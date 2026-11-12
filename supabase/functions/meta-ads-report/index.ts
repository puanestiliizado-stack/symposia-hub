import { createClient } from 'npm:@supabase/supabase-js@2';
const ACCOUNT = 'act_997758755790711';
const GATEWAY = 'https://connector-gateway.lovable.dev/meta_ads/v26.0';
const PRESETS = new Set(['last_7d', 'last_30d', 'last_90d', 'this_month', 'maximum']);
const CONV = ['omni_complete_registration', 'omni_purchase'];
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  try {
    const url = Deno.env.get('SUPABASE_URL')!, key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lov = Deno.env.get('LOVABLE_API_KEY'), meta = Deno.env.get('META_ADS_API_KEY');
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'Não autenticado' }, 401);
    const db = createClient(url, key, { auth: { persistSession: false } });
    const { data: u, error: ue } = await db.auth.getUser(token);
    if (ue || !u.user) return json({ error: 'Sessão inválida' }, 401);
    const { data: role } = await db.from('user_roles').select('id').eq('user_id', u.user.id).eq('role', 'admin').maybeSingle();
    if (!role) return json({ error: 'Acesso restrito a administradores' }, 403);
    if (!lov || !meta) return json({ error: 'Conexão com a Meta não configurada' }, 503);
    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const preset = PRESETS.has(body.preset) ? body.preset : 'last_30d';
    const headers = { Authorization: `Bearer ${lov}`, 'X-Connection-Api-Key': meta };
    const get = async (path: string, q: Record<string, string>) => {
      const r = await fetch(`${GATEWAY}${path}?${new URLSearchParams(q)}`, { headers });
      const t = await r.text();
      if (!r.ok) throw Object.assign(new Error(t), { status: r.status });
      return JSON.parse(t);
    };
    const [acct, camps, ins] = await Promise.all([
      get(`/${ACCOUNT}`, { fields: 'name,currency,timezone_name' }),
      get(`/${ACCOUNT}/campaigns`, { fields: 'id,name,effective_status,objective', limit: '200' }),
      get(`/${ACCOUNT}/insights`, { level: 'campaign', date_preset: preset, fields: 'campaign_id,spend,impressions,clicks,inline_link_clicks,cpc,ctr,actions', limit: '200' }),
    ]);
    const byId = new Map<string, any>((ins.data ?? []).map((i: any) => [i.campaign_id, i]));
    const campaigns = (camps.data ?? []).map((c: any) => {
      const i = byId.get(c.id) ?? {};
      const clicks = Number(i.inline_link_clicks ?? i.clicks ?? 0), spend = Number(i.spend ?? 0);
      const conversions = (i.actions ?? []).filter((a: any) => CONV.includes(a.action_type)).reduce((s: number, a: any) => s + Number(a.value), 0);
      return { id: c.id, name: c.name, status: c.effective_status, objective: c.objective, spend, impressions: Number(i.impressions ?? 0), clicks,
        cpc: clicks ? spend / clicks : null, conversions, conversionRate: clicks ? conversions / clicks : null };
    });
    return json({ account: { name: acct.name, currency: acct.currency, timezone: acct.timezone_name }, preset, campaigns });
  } catch (e) {
    const s = (e as any).status ?? 500;
    console.error('meta-ads-report', s, (e as Error).message);
    return json({ error: 'Falha ao consultar a Meta', status: s, details: (e as Error).message.slice(0, 500) }, s >= 400 && s < 600 ? s : 500);
  }
});
