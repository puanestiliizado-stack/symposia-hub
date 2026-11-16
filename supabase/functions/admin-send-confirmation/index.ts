import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { sendRegistrationEmail } from '../_shared/payment-safety.ts';

serve(async req => {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return json({});
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL'); const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return json({ error: 'Serviço indisponível' }, 503);
    const db = createClient(url, key);
    const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'Não autorizado' }, 401);
    const { data: { user }, error } = await db.auth.getUser(token);
    if (error || !user) return json({ error: 'Não autorizado' }, 401);
    const { data: admin, error: roleError } = await db.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (roleError || admin !== true) return json({ error: 'Acesso negado' }, 403);
    const body = await req.json();
    if (!body || typeof body.inscrito_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.inscrito_id) || !['inscricao', 'pagamento_aprovado'].includes(body.tipo)) return json({ error: 'Dados inválidos' }, 400);
    const success = await sendRegistrationEmail(url, key, body.inscrito_id, body.tipo);
    return json({ success }, success ? 200 : 502);
  } catch { return json({ error: 'Envio indisponível' }, 502); }
});