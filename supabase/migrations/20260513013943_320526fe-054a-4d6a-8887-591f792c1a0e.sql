
CREATE OR REPLACE FUNCTION public.verificar_certificado(p_token text)
RETURNS json
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v public.inscritos%ROWTYPE;
BEGIN
  IF p_token IS NULL OR length(trim(p_token)) < 8 THEN
    RETURN json_build_object('valid', false, 'reason', 'token_invalido');
  END IF;

  SELECT * INTO v FROM public.inscritos WHERE access_token = p_token;
  IF NOT FOUND THEN
    RETURN json_build_object('valid', false, 'reason', 'nao_encontrado');
  END IF;

  IF v.status_pagamento <> 'aprovado'::payment_status THEN
    RETURN json_build_object('valid', false, 'reason', 'pagamento_nao_aprovado', 'nome', v.nome);
  END IF;

  RETURN json_build_object(
    'valid', true,
    'nome', v.nome,
    'perfil', v.perfil,
    'tipo_ingresso', v.tipo_ingresso,
    'status_pagamento', v.status_pagamento,
    'presente', v.presente,
    'data_inscricao', v.created_at,
    'data_confirmacao', v.data_confirmacao_pagamento
  );
END;
$$;

REVOKE ALL ON FUNCTION public.verificar_certificado(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verificar_certificado(text) TO anon, authenticated;
