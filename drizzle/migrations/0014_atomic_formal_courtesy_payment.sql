CREATE OR REPLACE FUNCTION public.finalize_formal_courtesy(p_inscrito_id uuid,p_code text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE i public.inscritos%ROWTYPE; c public.cupons%ROWTYPE;
BEGIN
 SELECT * INTO i FROM public.inscritos WHERE id=p_inscrito_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Registration missing'; END IF;
 SELECT * INTO c FROM public.cupons WHERE codigo=p_code;
 IF NOT FOUND OR NOT c.ativo OR c.desconto_percentual<>100 OR i.cupom_codigo IS DISTINCT FROM c.codigo OR (c.edition_id IS NOT NULL AND c.edition_id IS DISTINCT FROM i.edition_id) OR (c.tipo_ingresso<>'todos' AND c.tipo_ingresso<>i.tipo_ingresso::text) THEN RAISE EXCEPTION 'Courtesy not authorized'; END IF;
 INSERT INTO public.pagamentos(inscrito_id,valor,metodo,status,referencia_externa,status_detail) VALUES(i.id,0,'pix','aprovado','cupom-'||c.codigo||'-'||i.id::text,'free_coupon') ON CONFLICT(referencia_externa) DO NOTHING;
 UPDATE public.inscritos SET status_pagamento='aprovado',valor=0 WHERE id=i.id;
 UPDATE public.leads SET status='convertido' WHERE inscrito_id=i.id;
END $$;
REVOKE ALL ON FUNCTION public.finalize_formal_courtesy(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_formal_courtesy(uuid,text) TO service_role;