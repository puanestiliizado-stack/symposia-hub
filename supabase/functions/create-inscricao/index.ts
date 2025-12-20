import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

const VALID_PERFIS = ["pai_cuidador", "profissional_saude", "educador", "estudante"];
const VALID_TICKET_TYPES = ["estudante", "profissional", "vip"];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { nome, email, whatsapp, perfil, tipo_ingresso } = await req.json();
    
    console.log("Creating inscricao:", { nome, email, perfil, tipo_ingresso });

    // Server-side validation
    const errors: string[] = [];

    // Validate nome
    if (!nome || typeof nome !== "string") {
      errors.push("Nome é obrigatório");
    } else if (nome.trim().length < 2 || nome.trim().length > 100) {
      errors.push("Nome deve ter entre 2 e 100 caracteres");
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== "string") {
      errors.push("E-mail é obrigatório");
    } else if (!emailRegex.test(email) || email.length > 255) {
      errors.push("E-mail inválido");
    }

    // Validate whatsapp (Brazilian format or international)
    const whatsappClean = whatsapp?.replace(/\D/g, "") || "";
    if (!whatsapp || whatsappClean.length < 10 || whatsappClean.length > 15) {
      errors.push("WhatsApp inválido");
    }

    // Validate perfil
    if (!perfil || !VALID_PERFIS.includes(perfil)) {
      errors.push("Perfil inválido");
    }

    // Validate tipo_ingresso
    if (!tipo_ingresso || !VALID_TICKET_TYPES.includes(tipo_ingresso)) {
      errors.push("Tipo de ingresso inválido");
    }

    if (errors.length > 0) {
      console.log("Validation errors:", errors);
      return new Response(JSON.stringify({ error: errors.join(", ") }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // SERVER-SIDE price calculation - cannot be manipulated
    const valor = TICKET_PRICES[tipo_ingresso];

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from("inscritos")
      .insert({
        nome: nome.trim(),
        email: email.toLowerCase().trim(),
        whatsapp: whatsappClean,
        perfil,
        tipo_ingresso,
        valor,
      })
      .select("id, access_token")
      .single();

    if (error) {
      console.error("Database error:", error);
      return new Response(JSON.stringify({ error: "Erro ao criar inscrição" }), {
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
    console.error("Create inscricao error:", error);
    return new Response(JSON.stringify({ error: "Erro interno do servidor" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
