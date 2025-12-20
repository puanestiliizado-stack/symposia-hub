import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Server-side ticket prices - cannot be manipulated by client
const TICKET_PRICES: Record<string, number> = {
  estudante: 80,
  profissional: 150,
  vip: 250,
};

// Zod schema for strict input validation
const InscricaoSchema = z.object({
  nome: z.string()
    .min(1)
    .max(100)
    .transform(val => val.trim())
    .refine(val => val.length >= 2, { message: "Nome deve ter pelo menos 2 caracteres" }),
  email: z.string()
    .email()
    .max(255)
    .transform(val => val.toLowerCase().trim()),
  whatsapp: z.string()
    .min(1)
    .transform(val => val.replace(/\D/g, ""))
    .refine(val => val.length >= 10 && val.length <= 15, { message: "WhatsApp deve ter entre 10 e 15 dígitos" }),
  perfil: z.enum(["pai_cuidador", "profissional_saude", "educador", "estudante"]),
  tipo_ingresso: z.enum(["estudante", "profissional", "vip"]),
});

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rawBody = await req.json();
    
    // Validate with zod schema
    const parseResult = InscricaoSchema.safeParse(rawBody);
    
    if (!parseResult.success) {
      // Log detailed errors server-side only
      console.log("Validation errors:", parseResult.error.issues);
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Dados inválidos. Verifique os campos e tente novamente." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { nome, email, whatsapp, perfil, tipo_ingresso } = parseResult.data;
    
    console.log("Creating inscricao for:", email);

    // SERVER-SIDE price calculation - cannot be manipulated
    const valor = TICKET_PRICES[tipo_ingresso];

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from("inscritos")
      .insert({
        nome,
        email,
        whatsapp,
        perfil,
        tipo_ingresso,
        valor,
      })
      .select("id, access_token")
      .single();

    if (error) {
      // Log detailed error server-side only
      console.error("Database error:", error.code, error.message);
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Não foi possível processar sua inscrição. Tente novamente." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Inscricao created successfully:", data.id);

    return new Response(JSON.stringify({ 
      id: data.id, 
      access_token: data.access_token 
    }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    // Log detailed error server-side only
    console.error("Create inscricao error:", error);
    
    return new Response(JSON.stringify({ error: "Erro ao processar sua solicitação." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
