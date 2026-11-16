import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { buildTestPreference, isAllowedTestUser } from '../_shared/test-r1.ts';

const SITE = 'https://simposio-piteaetdah.com.br';
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Método não permitido' }, 405);
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return json({ error: 'Faça login' }, 401);
  const url = Deno.env.get('SUPABASE_URL')!, anon = Deno.env.get('SUPABASE_ANON_KEY')!, service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const mpToken = Deno.env.get('MERCADO_PAGO_ACCESS_TOKEN');
  const { data: { user }, error } = await createClient(url, anon).auth.getUser(auth.slice(7));
  if (error || !user) return json({ error: 'Faça login' }, 401);
  if (!isAllowedTestUser(user)) return json({ error: 'Indisponível' }, 403);
  if (!mpToken) return json({ error: 'Pagamento indisponível' }, 503);
  // Request body is intentionally ignored: price, email, reference and status come only from the server.
  const db = createClient(url, service);
  const { data: r, error: rErr } = await db.rpc('reserve_test_order', { p_user: user.id, p_email: user.email });
  if (rErr) return json({ error: 'Não foi possível reservar o teste' }, 409);
  if (r.state === 'finalizado') return json({ state: 'finalizado' }, 410);
  if (r.init_point) return json({ state: r.state, init_point: r.init_point });
  const pref = buildTestPreference(r.id, user.email!, url, SITE);
  const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST', headers: { Authorization: `Bearer ${mpToken}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': r.id },
    body: JSON.stringify(pref), signal: AbortSignal.timeout(20000),
  });
  const mp = await res.json().catch(() => ({}));
  if (!res.ok || !mp.init_point) {
    console.error('test_r1_preference_failed', res.status, mp?.message);
    return json({ error: 'O Mercado Pago recusou criar o pagamento de teste', status: res.status, details: mp?.message ?? null }, 502);
  }
  await db.from('test_payment_orders').update({ mp_preference_id: String(mp.id), mp_init_point: mp.init_point }).eq('id', r.id).eq('status', 'created');
  return json({ state: 'new', init_point: mp.init_point });
});
