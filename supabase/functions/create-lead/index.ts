import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VALID_PERFIS = ["pai_cuidador", "profissional_saude", "educador", "estudante"];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { nome, whatsapp, perfil } = await req.json();
    
    console.log("Creating lead:", { nome, perfil });

    // Server-side validation
    const errors: string[] = [];

    // Validate nome
    if (!nome || typeof nome !== "string") {
      errors.push("Nome é obrigatório");
    } else if (nome.trim().length < 2 || nome.trim().length > 100) {
      errors.push("Nome deve ter entre 2 e 100 caracteres");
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

    if (errors.length > 0) {
      console.log("Validation errors:", errors);
      return new Response(JSON.stringify({ error: errors.join(", ") }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data, error } = await supabase
      .from("leads")
      .insert({
        nome: nome.trim(),
        whatsapp: whatsappClean,
        perfil,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Database error:", error);
      return new Response(JSON.stringify({ error: "Erro ao salvar interesse" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Lead created successfully:", data.id);

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Create lead error:", error);
    return new Response(JSON.stringify({ error: "Erro interno do servidor" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
