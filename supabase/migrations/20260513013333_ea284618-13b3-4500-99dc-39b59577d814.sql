
-- 1) Tracking columns (nullable, safe)
ALTER TABLE public.inscritos
  ADD COLUMN IF NOT EXISTS aprovado_manual boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS aprovado_por uuid,
  ADD COLUMN IF NOT EXISTS data_confirmacao_pagamento timestamptz;

-- 2) Re-attach payment->inscrito sync trigger (function already exists)
DROP TRIGGER IF EXISTS trg_sync_inscrito_on_payment_update ON public.pagamentos;
CREATE TRIGGER trg_sync_inscrito_on_payment_update
AFTER INSERT OR UPDATE ON public.pagamentos
FOR EACH ROW EXECUTE FUNCTION public.sync_inscrito_on_payment_update();

-- 3) Secure RPC for manual admin approval
CREATE OR REPLACE FUNCTION public.confirmar_pagamento_inscrito(p_inscrito_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin uuid := auth.uid();
  v_inscrito public.inscritos%ROWTYPE;
  v_pag_id uuid;
  v_now timestamptz := now();
BEGIN
  IF v_admin IS NULL OR NOT public.has_role(v_admin, 'admin'::app_role) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem confirmar pagamentos.'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_inscrito FROM public.inscritos WHERE id = p_inscrito_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inscrito % não encontrado.', p_inscrito_id USING ERRCODE = 'P0002';
  END IF;

  -- Update inscrito
  UPDATE public.inscritos
  SET status_pagamento = 'aprovado'::payment_status,
      aprovado_manual = true,
      aprovado_por = v_admin,
      data_confirmacao_pagamento = v_now
  WHERE id = p_inscrito_id;

  -- Sync pagamentos: pega o mais recente
  SELECT id INTO v_pag_id
  FROM public.pagamentos
  WHERE inscrito_id = p_inscrito_id
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_pag_id IS NOT NULL THEN
    UPDATE public.pagamentos
    SET status = 'aprovado'::payment_status,
        metodo = 'manual_admin'::payment_method
    WHERE id = v_pag_id;
  ELSE
    INSERT INTO public.pagamentos (inscrito_id, valor, metodo, status)
    VALUES (p_inscrito_id, v_inscrito.valor, 'manual_admin'::payment_method, 'aprovado'::payment_status);
  END IF;

  -- Sync lead
  UPDATE public.leads SET status = 'convertido'::lead_status WHERE inscrito_id = p_inscrito_id;

  RETURN json_build_object(
    'success', true,
    'inscrito_id', p_inscrito_id,
    'aprovado_por', v_admin,
    'data_confirmacao', v_now
  );
END;
$$;

REVOKE ALL ON FUNCTION public.confirmar_pagamento_inscrito(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.confirmar_pagamento_inscrito(uuid) TO authenticated;
