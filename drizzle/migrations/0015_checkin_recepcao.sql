ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'recepcao';

CREATE TABLE public.checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inscrito_id uuid NOT NULL REFERENCES public.inscritos(id),
  edition_id uuid NOT NULL REFERENCES public.event_editions(id),
  checked_by uuid NOT NULL,
  checked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (inscrito_id, edition_id)
);
GRANT SELECT ON public.checkins TO authenticated;
GRANT ALL ON public.checkins TO service_role;
ALTER TABLE public.checkins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins leem check-ins" ON public.checkins FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.is_checkin_staff(_uid uuid) RETURNS boolean
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN RETURN EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_uid AND role::text IN ('admin','recepcao')); END $$;

CREATE OR REPLACE FUNCTION public.is_checkin_owner(_uid uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
 SELECT public.has_role(_uid,'admin') AND EXISTS(SELECT 1 FROM auth.users WHERE id=_uid AND lower(email)='irannunes98@gmail.com' AND email_confirmed_at IS NOT NULL) $$;

CREATE OR REPLACE FUNCTION public.registrar_checkin(p_token text DEFAULT NULL, p_inscrito_id uuid DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
DECLARE u uuid:=auth.uid(); i public.inscritos%ROWTYPE; c public.checkins%ROWTYPE; ed uuid:='00000000-0000-0000-0000-000000000003';
BEGIN
 IF u IS NULL OR NOT public.is_checkin_staff(u) THEN RAISE EXCEPTION 'Acesso negado' USING ERRCODE='42501'; END IF;
 IF p_inscrito_id IS NOT NULL THEN SELECT * INTO i FROM public.inscritos WHERE id=p_inscrito_id FOR UPDATE;
 ELSIF p_token IS NOT NULL AND length(btrim(p_token)) BETWEEN 8 AND 200 THEN SELECT * INTO i FROM public.inscritos WHERE access_token=btrim(p_token) FOR UPDATE;
 END IF;
 IF NOT FOUND OR i.id IS NULL THEN RETURN jsonb_build_object('status','nao_encontrado'); END IF;
 IF i.edition_id IS DISTINCT FROM ed THEN RETURN jsonb_build_object('status','outra_edicao','nome',i.nome); END IF;
 IF i.status_pagamento<>'aprovado' THEN RETURN jsonb_build_object('status','nao_pago','nome',i.nome); END IF;
 INSERT INTO public.checkins(inscrito_id,edition_id,checked_by) VALUES(i.id,ed,u) ON CONFLICT DO NOTHING RETURNING * INTO c;
 IF c.id IS NULL THEN
  SELECT * INTO c FROM public.checkins WHERE inscrito_id=i.id AND edition_id=ed;
  RETURN jsonb_build_object('status','ja_entrou','nome',i.nome,'tipo',i.tipo_ingresso,'checked_at',c.checked_at);
 END IF;
 UPDATE public.inscritos SET presente=true WHERE id=i.id;
 RETURN jsonb_build_object('status','liberado','nome',i.nome,'tipo',i.tipo_ingresso,'checked_at',c.checked_at);
END $$;

CREATE OR REPLACE FUNCTION public.buscar_inscrito_checkin(p_q text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_checkin_staff(auth.uid()) THEN RAISE EXCEPTION 'Acesso negado' USING ERRCODE='42501'; END IF;
 IF p_q IS NULL OR length(btrim(p_q))<3 THEN RETURN '[]'::jsonb; END IF;
 RETURN (SELECT coalesce(jsonb_agg(x),'[]') FROM (SELECT i.id,i.nome,i.tipo_ingresso tipo,i.status_pagamento status,
   EXISTS(SELECT 1 FROM public.checkins k WHERE k.inscrito_id=i.id) entrou
  FROM public.inscritos i WHERE i.edition_id='00000000-0000-0000-0000-000000000003' AND i.nome ILIKE '%'||btrim(p_q)||'%' ORDER BY i.nome LIMIT 15) x);
END $$;

CREATE OR REPLACE FUNCTION public.painel_checkin()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
DECLARE ed uuid:='00000000-0000-0000-0000-000000000003';
BEGIN
 IF auth.uid() IS NULL OR NOT public.is_checkin_owner(auth.uid()) THEN RAISE EXCEPTION 'Acesso negado' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object(
  'pagos',(SELECT count(*) FROM public.inscritos WHERE edition_id=ed AND status_pagamento='aprovado'),
  'presentes',(SELECT count(*) FROM public.checkins WHERE edition_id=ed),
  'por_tipo',(SELECT coalesce(jsonb_object_agg(t,n),'{}') FROM (SELECT i.tipo_ingresso::text t,count(*) n FROM public.checkins k JOIN public.inscritos i ON i.id=k.inscrito_id WHERE k.edition_id=ed GROUP BY 1) s),
  'ultimos',(SELECT coalesce(jsonb_agg(x),'[]') FROM (SELECT i.nome,i.tipo_ingresso tipo,k.checked_at FROM public.checkins k JOIN public.inscritos i ON i.id=k.inscrito_id WHERE k.edition_id=ed ORDER BY k.checked_at DESC LIMIT 30) x));
END $$;

REVOKE ALL ON FUNCTION public.registrar_checkin(text,uuid), public.buscar_inscrito_checkin(text), public.painel_checkin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_checkin(text,uuid), public.buscar_inscrito_checkin(text), public.painel_checkin() TO authenticated;

CREATE OR REPLACE FUNCTION public.notify_checkin() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
BEGIN PERFORM realtime.send('{}'::jsonb,'checkin','checkin-painel',true); RETURN NEW; END $$;
CREATE TRIGGER trg_notify_checkin AFTER INSERT ON public.checkins FOR EACH ROW EXECUTE FUNCTION public.notify_checkin();

CREATE POLICY "Dono le aviso de check-in" ON realtime.messages FOR SELECT TO authenticated
 USING (realtime.topic()='checkin-painel' AND public.is_checkin_owner(auth.uid()));