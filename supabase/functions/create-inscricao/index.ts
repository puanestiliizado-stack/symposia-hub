import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-user-id",
};

// Rate limiting: max 5 requests per IP per 60 seconds
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > RATE_LIMIT_MAX;
}

// III edition pricing - must match get-lot-info
const EDITION_III_ID = "00000000-0000-0000-0000-000000000003";
const TOTAL_CAPACITY = 440;
const STUDENT_CAPACITY = 176; // 40% of 440
const VIP_PRICE = 299.99;
const ESTUDANTE_PRICE = 149.99; // 50% off the general ticket

const CarteirinhaSchema = z.object({
  base64: z.string().min(1).max(7 * 1024 * 1024), // ~5MB file in base64
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  fileName: z.string().max(255),
}).nullable().optional();

// Server-side flash offer gate (single source of truth)
const FLASH_OFFER_ACTIVE = false;
const FLASH_OFFER_PRICE = 127.90;

const InscricaoSchema = z.object({
  nome: z.string()
    .min(1)
    .max(100)
    .transform(val => val.trim())
    .refine(val => val.length >= 2, { message: "Nome deve ter pelo menos 2 caracteres" }),
  nome_cracha: z.string()
    .max(20)
    .transform(val => val.trim())
    .optional()
    .default(""),
  cpf: z.string()
    .transform(val => val.replace(/\D/g, ""))
    .refine(val => val.length === 11, { message: "CPF deve ter 11 dígitos" }),
  email: z.string()
    .email()
    .max(255)
    .transform(val => val.toLowerCase().trim()),
  whatsapp: z.string()
    .min(1)
    .transform(val => val.replace(/\D/g, ""))
    .refine(val => val.length >= 10 && val.length <= 15, { message: "WhatsApp deve ter entre 10 e 15 dígitos" }),
  perfil: z.enum(["pai_cuidador", "profissional_saude", "educador", "estudante"]),
  tipo_ingresso: z.enum(["estudante", "vip"]),
  flash_offer: z.boolean().optional().default(false),
  carteirinha: CarteirinhaSchema,
});

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(clientIp)) {
      return new Response(JSON.stringify({ error: "Muitas tentativas. Aguarde um momento e tente novamente." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawBody = await req.json();
    const parseResult = InscricaoSchema.safeParse(rawBody);

    if (!parseResult.success) {
      console.log("Validation errors:", parseResult.error.issues);
      return new Response(JSON.stringify({ error: "Dados inválidos. Verifique os campos e tente novamente." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { nome, nome_cracha, cpf, email, whatsapp, perfil, tipo_ingresso, carteirinha } = parseResult.data;
    if (tipo_ingresso === 'estudante' && !carteirinha) return new Response(JSON.stringify({ error: 'Envie o comprovante de estudante para esta modalidade.' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    // Require a signed-in participant: validate the session token on the server
    const authHeader = req.headers.get("authorization") || "";
    const jwt = authHeader.replace(/^Bearer\s+/i, "");
    const authClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data: authData } = jwt ? await authClient.auth.getUser(jwt) : { data: { user: null } };
    const authUser = authData?.user;
    if (!authUser) {
      return new Response(JSON.stringify({ error: "Entre na sua conta para concluir a inscrição." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if ((authUser.email || "").toLowerCase() !== email) {
      return new Response(JSON.stringify({ error: "Use o mesmo e-mail da conta com que você entrou." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = authUser.id;

    console.log("Creating inscricao for:", email, userId ? `(user: ${userId.substring(0, 8)}...)` : "(anonymous)");

    // Upload carteirinha if provided (server-side only, using service role key)
    let carteirinhaUrl: string | null = null;
    if (carteirinha) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const uploadClient = createClient(supabaseUrl, supabaseServiceKey);

      const ext = carteirinha.contentType === "application/pdf" ? "pdf" : (carteirinha.contentType.split("/")[1] === "jpeg" ? "jpg" : carteirinha.contentType.split("/")[1]);
      const fileName = `${crypto.randomUUID()}.${ext}`;
      const fileBytes = Uint8Array.from(atob(carteirinha.base64), c => c.charCodeAt(0));

      // Validate actual file size server-side (max 5MB)
      if (!fileBytes.length || fileBytes.length > 5 * 1024 * 1024) {
        return new Response(JSON.stringify({ error: "Arquivo muito grande. Máximo 5MB." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error: uploadError } = await uploadClient.storage
        .from("carteirinhas")
        .upload(fileName, fileBytes, { contentType: carteirinha.contentType });

      if (uploadError) {
        console.error("Upload error:", uploadError.message);
        return new Response(JSON.stringify({ error: "Erro ao enviar carteirinha." }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      carteirinhaUrl = fileName;
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: edition, error: editionError } = await supabase.from('event_editions').select('status').eq('id', EDITION_III_ID).single();
    if (editionError || !edition) throw new Error('EDITION_LOOKUP_FAILED');
    if (edition.status !== 'ativo') return new Response(JSON.stringify({ error: 'As inscrições desta edição não estão abertas.' }), { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const { count: totalSold, error: totalError } = await supabase
      .from("inscritos")
      .select("id", { count: "exact", head: true })
      .eq("edition_id", EDITION_III_ID)
      .eq("status_pagamento", "aprovado");
    if (totalError) throw new Error('CAPACITY_LOOKUP_FAILED');

    if ((totalSold || 0) >= TOTAL_CAPACITY) {
      return new Response(JSON.stringify({ error: "Os ingressos estão esgotados." }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (tipo_ingresso === "estudante") {
      const { count: studentsSold, error: studentError } = await supabase
        .from("inscritos")
        .select("id", { count: "exact", head: true })
        .eq("edition_id", EDITION_III_ID)
        .eq("tipo_ingresso", "estudante")
        .eq("status_pagamento", "aprovado");
      if (studentError) throw new Error('STUDENT_CAPACITY_LOOKUP_FAILED');
      if ((studentsSold || 0) >= STUDENT_CAPACITY) {
        return new Response(JSON.stringify({ error: "Os ingressos de estudante estão esgotados. O ingresso geral continua disponível." }), {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const valor = tipo_ingresso === "vip" ? VIP_PRICE : ESTUDANTE_PRICE;

    // One active inscription per e-mail, WhatsApp or CPF in the III edition
    const { data: existing, error: existingError } = await supabase
      .from("inscritos")
      .select("id, email, whatsapp, cpf, user_id, tipo_ingresso, valor, status_pagamento, access_token")
      .eq("edition_id", EDITION_III_ID)
      .neq("status_pagamento", "cancelado")
      .or(`email.eq."${email}",whatsapp.eq.${whatsapp},cpf.eq.${cpf}`)
      .limit(1)
      .maybeSingle();
    if (existingError) throw new Error('DUPLICATE_LOOKUP_FAILED');

    if (existing) {
      const own = existing.user_id === userId || (!existing.user_id && existing.email === email);
      const field = existing.email === email ? "e-mail" : existing.cpf === cpf ? "CPF" : "WhatsApp";
      const pending = existing.status_pagamento === "pendente";
      return new Response(JSON.stringify({
        error: own
          ? (pending
              ? "Você já iniciou uma inscrição. Conclua o pagamento dela."
              : "Você já possui uma inscrição confirmada. Acesse a Minha Área.")
          : `Já existe uma inscrição com este ${field}. Se for sua, entre com o e-mail usado nela ou fale com o suporte.`,
        duplicate: true,
        tipo_ingresso: own ? existing.tipo_ingresso : undefined,
        valor: own ? existing.valor : undefined,
        access_token: own && pending ? existing.access_token : undefined,
      }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data, error } = await supabase
      .from("inscritos")
      .insert({
        nome,
        nome_cracha: nome_cracha || nome.split(" ")[0],
        cpf,
        email,
        whatsapp,
        perfil,
        tipo_ingresso,
        valor,
        carteirinha_url: carteirinhaUrl,
        user_id: userId,
        edition_id: EDITION_III_ID,
      })
      .select("id, access_token")
      .single();

    if (error) {
      console.error("Database error:", error.code, error.message);
      return new Response(JSON.stringify({ error: "Não foi possível processar sua inscrição. Tente novamente." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Inscricao created successfully:", data.id);

    // Also create a lead for follow-up (fire and forget)
    try {
      await supabase.from("leads").insert({
        nome,
        whatsapp,
        perfil,
        email,
        inscrito_id: data.id,
        status: "lead",
        edition_id: EDITION_III_ID,
      });
      console.log("Lead created for inscrito:", data.id);
    } catch (leadError) {
      console.error("Failed to create lead:", leadError);
    }

    // Send confirmation email (fire and forget)
    try {
      const emailPayload = {
        inscrito_id: data.id,
        to: email,
        nome,
        tipo: "inscricao",
        tipo_ingresso,
        valor,
      };
      const emailResp = await fetch(`${supabaseUrl}/functions/v1/send-confirmation-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${supabaseServiceKey}`,
        },
        body: JSON.stringify(emailPayload),
      });
      await emailResp.text();
      console.log("Confirmation email triggered for:", email);
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
      // Don't fail the inscription if email fails
    }

    return new Response(JSON.stringify({
      id: data.id,
      access_token: data.access_token,
    }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Create inscricao error:", error);
    return new Response(JSON.stringify({ error: "Erro ao processar sua solicitação." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
