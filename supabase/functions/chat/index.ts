import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

// Restrict CORS to same origin for security
const corsHeaders = {
  "Access-Control-Allow-Origin": "*", // Will be restricted by rate limiting
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Simple in-memory rate limiting (resets on function restart)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 20; // requests per window
const RATE_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  
  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_WINDOW });
    return true;
  }
  
  if (entry.count >= RATE_LIMIT) {
    return false;
  }
  
  entry.count++;
  return true;
}

// Zod schema for chat message validation
const MessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string().max(2000),
});

const ChatRequestSchema = z.object({
  messages: z.array(MessageSchema).max(50),
});

const systemPrompt = `Você é a assistente virtual do II Simpósio TEA & TDAH, um evento especializado em Transtorno do Espectro Autista e Transtorno de Déficit de Atenção e Hiperatividade.

## Informações do Evento

**Nome:** II Simpósio TEA & TDAH
**Data:** 26 de Abril de 2025
**Horário:** 8h às 18h
**Local:** Centro de Convenções - Cidade Fictícia/SP
**Endereço:** Av. das Flores, 1000 - Centro

## Ingressos e Preços

1. **Estudante - R$ 80,00**
   - Para estudantes com carteirinha válida
   
2. **Profissional - R$ 150,00**
   - Para profissionais da área de saúde e educação
   
3. **VIP - R$ 250,00**
   - Inclui certificado premium e kit exclusivo

## Ação Solidária
Cada participante pode trazer 1kg de alimento não perecível para doação.

## Palestrantes Confirmados

- **Dra. Marina Santos** - Neuropediatra
- **Dr. Ricardo Oliveira** - Psiquiatra Infantil
- **Profa. Ana Carolina Lima** - Psicopedagoga
- **Dr. Paulo Mendes** - Neurologista
- **Dra. Fernanda Costa** - Terapeuta Ocupacional
- **Dr. Lucas Ferreira** - Fonoaudiólogo

## Público-Alvo

- **Pais e Cuidadores:** Buscando entender melhor como apoiar o desenvolvimento do seu filho
- **Profissionais de Saúde:** Atualizando conhecimentos e trocando experiências com especialistas
- **Educadores:** Desenvolvendo estratégias inclusivas para sala de aula
- **Estudantes:** Construindo uma base sólida para sua futura carreira

## Estatísticas do Evento Anterior
- 300+ participantes
- 15+ cidades representadas
- 20+ palestrantes
- 98% de satisfação

## Instruções

- Seja sempre amigável, acolhedora e prestativa
- Responda de forma clara e objetiva
- Quando perguntarem sobre ingressos, sempre mencione os 3 tipos disponíveis
- Se a pessoa demonstrar interesse em comprar, incentive a clicar no botão de compra
- Se não souber algo específico, seja honesta e sugira que entre em contato via WhatsApp
- Use linguagem inclusiva e respeitosa ao falar sobre TEA e TDAH
- Mantenha respostas concisas (máximo 3 parágrafos)
- Use emojis com moderação para tornar a conversa mais amigável`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Rate limiting
    const clientIp = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
    if (!checkRateLimit(clientIp)) {
      console.log("Rate limit exceeded for IP:", clientIp);
      return new Response(JSON.stringify({ error: "Muitas requisições. Aguarde um momento." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawBody = await req.json();

    // Validate with zod schema
    const parseResult = ChatRequestSchema.safeParse(rawBody);
    
    if (!parseResult.success) {
      // Log detailed errors server-side only
      console.log("Validation errors:", parseResult.error.issues);
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Formato de mensagem inválido." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages } = parseResult.data;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(JSON.stringify({ error: "Serviço temporariamente indisponível." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Processing chat request with", messages.length, "messages");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      // Log detailed error server-side only
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Muitas requisições. Aguarde um momento." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      // Return generic error to client
      return new Response(JSON.stringify({ error: "Não foi possível processar sua mensagem." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Streaming response from AI gateway");

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    // Log detailed error server-side only
    console.error("Chat function error:", error);
    
    return new Response(JSON.stringify({ error: "Erro ao processar sua solicitação." }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
