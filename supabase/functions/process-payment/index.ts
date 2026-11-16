import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
serve((req) => new Response(JSON.stringify({ error: 'Fluxo desativado. Utilize o checkout Mercado Pago.' }), {
  status: req.method === 'OPTIONS' ? 200 : 410,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
}));
