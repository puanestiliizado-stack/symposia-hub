ALTER TABLE public.inscritos ADD COLUMN IF NOT EXISTS email_pagamento_enviado boolean NOT NULL DEFAULT false;
ALTER TABLE public.pagamentos ADD COLUMN IF NOT EXISTS mp_updated_at timestamptz;
CREATE TABLE public.registration_email_delivery (
 inscrito_id uuid NOT NULL REFERENCES public.inscritos(id) ON DELETE CASCADE,
 tipo text NOT NULL CHECK (tipo IN ('inscricao','pagamento_aprovado')),
 claim uuid, locked_until timestamptz, first_attempt_at timestamptz NOT NULL DEFAULT now(), sent_at timestamptz,
 PRIMARY KEY(inscrito_id,tipo)
);
GRANT ALL ON public.registration_email_delivery TO service_role;
ALTER TABLE public.registration_email_delivery ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.claim_registration_email(p_inscrito_id uuid,p_tipo text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE i public.inscritos%ROWTYPE; d public.registration_email_delivery%ROWTYPE; t uuid;
BEGIN
 IF p_tipo NOT IN ('inscricao','pagamento_aprovado') THEN RAISE EXCEPTION 'Invalid type'; END IF;
 SELECT * INTO i FROM public.inscritos WHERE id=p_inscrito_id FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('claimed',false,'reason','missing'); END IF;
 IF p_tipo='pagamento_aprovado' THEN
  IF i.status_pagamento<>'aprovado' OR NOT EXISTS(SELECT 1 FROM public.pagamentos p WHERE p.inscrito_id=i.id AND p.status='aprovado' AND ((p.mp_updated_at IS NOT NULL AND p.valor>0) OR (p.valor=0 AND p.status_detail='free_coupon') OR (p.metodo='manual_admin' AND i.aprovado_manual AND i.aprovado_por IS NOT NULL))) THEN RETURN jsonb_build_object('claimed',false,'reason','unverified'); END IF;
  IF i.email_pagamento_enviado THEN RETURN jsonb_build_object('claimed',false,'reason','sent'); END IF;
 ELSE
  IF i.email_enviado THEN RETURN jsonb_build_object('claimed',false,'reason','sent'); END IF;
 END IF;
 INSERT INTO public.registration_email_delivery(inscrito_id,tipo) VALUES(i.id,p_tipo) ON CONFLICT DO NOTHING;
 SELECT * INTO d FROM public.registration_email_delivery WHERE inscrito_id=i.id AND tipo=p_tipo FOR UPDATE;
 IF d.sent_at IS NOT NULL THEN RETURN jsonb_build_object('claimed',false,'reason','sent'); END IF;
 IF d.locked_until>now() THEN RETURN jsonb_build_object('claimed',false,'reason','busy'); END IF;
 IF d.first_attempt_at<now()-interval '23 hours' THEN RETURN jsonb_build_object('claimed',false,'reason','review_required'); END IF;
 t:=gen_random_uuid();
 UPDATE public.registration_email_delivery SET claim=t,locked_until=now()+interval '2 minutes' WHERE inscrito_id=i.id AND tipo=p_tipo;
 RETURN jsonb_build_object('claimed',true,'token',t,'record',jsonb_build_object('nome',i.nome,'email',i.email,'tipo_ingresso',i.tipo_ingresso,'valor',i.valor));
END $$;
CREATE OR REPLACE FUNCTION public.finish_registration_email(p_inscrito_id uuid,p_tipo text,p_claim uuid,p_success boolean,p_definitive_failure boolean DEFAULT false) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 PERFORM id FROM public.inscritos WHERE id=p_inscrito_id FOR UPDATE;
 UPDATE public.registration_email_delivery SET locked_until=NULL,claim=NULL,sent_at=CASE WHEN p_success THEN now() ELSE sent_at END,first_attempt_at=CASE WHEN p_definitive_failure THEN now() ELSE first_attempt_at END WHERE inscrito_id=p_inscrito_id AND tipo=p_tipo AND claim=p_claim;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invalid claim'; END IF;
 IF p_success THEN
  IF p_tipo='pagamento_aprovado' THEN UPDATE public.inscritos SET email_pagamento_enviado=true WHERE id=p_inscrito_id;
  ELSE UPDATE public.inscritos SET email_enviado=true WHERE id=p_inscrito_id; END IF;
 END IF;
END $$;
CREATE OR REPLACE FUNCTION public.apply_verified_mp_payment(p_inscrito_id uuid,p_payment_id text,p_amount numeric,p_status text,p_updated_at timestamptz,p_method text,p_detail text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE i public.inscritos%ROWTYPE; p public.pagamentos%ROWTYPE; s public.payment_status; expected numeric; discount numeric:=0;
BEGIN
 SELECT * INTO i FROM public.inscritos WHERE id=p_inscrito_id FOR UPDATE;
 IF NOT FOUND OR p_payment_id !~ '^[0-9]+$' OR p_updated_at IS NULL THEN RAISE EXCEPTION 'Invalid payment'; END IF;
 IF i.cupom_codigo IS NOT NULL THEN SELECT desconto_percentual INTO discount FROM public.cupons WHERE codigo=i.cupom_codigo; IF NOT FOUND THEN RAISE EXCEPTION 'Invalid coupon reference'; END IF; END IF;
 expected:=round(i.valor*(1-discount/100),2);
 IF p_amount<>expected OR p_amount<=0 THEN RAISE EXCEPTION 'Payment amount mismatch'; END IF;
 s:=CASE WHEN p_status='approved' THEN 'aprovado'::public.payment_status WHEN p_status IN ('rejected','cancelled','refunded','charged_back') THEN 'cancelado'::public.payment_status ELSE 'pendente'::public.payment_status END;
 SELECT * INTO p FROM public.pagamentos WHERE referencia_externa=p_payment_id FOR UPDATE;
 IF FOUND THEN
  IF p.inscrito_id<>i.id THEN RAISE EXCEPTION 'Payment reference mismatch'; END IF;
  IF p.mp_updated_at>=p_updated_at THEN RETURN jsonb_build_object('status',i.status_pagamento,'skipped',true); END IF;
  IF p.status='aprovado' AND p_status NOT IN ('refunded','charged_back','approved') THEN RETURN jsonb_build_object('status',i.status_pagamento,'skipped',true); END IF;
  UPDATE public.pagamentos SET status=s,status_detail=p_detail,mp_updated_at=p_updated_at WHERE id=p.id;
 ELSE
  INSERT INTO public.pagamentos(inscrito_id,valor,metodo,status,referencia_externa,status_detail,mp_updated_at) VALUES(i.id,p_amount,p_method::public.payment_method,s,p_payment_id,p_detail,p_updated_at);
 END IF;
 IF EXISTS(SELECT 1 FROM public.pagamentos WHERE inscrito_id=i.id AND status='aprovado') THEN s:='aprovado'; END IF;
 UPDATE public.inscritos SET status_pagamento=s WHERE id=i.id;
 UPDATE public.leads SET status=CASE WHEN s='aprovado' THEN 'convertido'::public.lead_status ELSE status END WHERE inscrito_id=i.id;
 RETURN jsonb_build_object('status',s);
END $$;
REVOKE ALL ON FUNCTION public.claim_registration_email(uuid,text),public.finish_registration_email(uuid,text,uuid,boolean,boolean),public.apply_verified_mp_payment(uuid,text,numeric,text,timestamptz,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_registration_email(uuid,text),public.finish_registration_email(uuid,text,uuid,boolean,boolean),public.apply_verified_mp_payment(uuid,text,numeric,text,timestamptz,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.protect_payment_email_flag() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$ BEGIN IF auth.uid() IS NOT NULL THEN NEW.email_pagamento_enviado:=OLD.email_pagamento_enviado; END IF; RETURN NEW; END $$;
CREATE TRIGGER protect_payment_email_flag BEFORE UPDATE ON public.inscritos FOR EACH ROW EXECUTE FUNCTION public.protect_payment_email_flag();