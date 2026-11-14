CREATE OR REPLACE FUNCTION public.validate_cupom(p_codigo text, p_tipo_ingresso text, p_access_token text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result json; v_code text := upper(trim(p_codigo)); v_holder boolean := false;
BEGIN
  IF p_access_token IS NOT NULL AND length(p_access_token) > 0 THEN
    SELECT EXISTS (SELECT 1 FROM public.inscritos i WHERE i.access_token = p_access_token AND upper(coalesce(i.cupom_codigo,'')) = v_code) INTO v_holder;
  END IF;
  SELECT json_build_object('valid', true, 'desconto_percentual', c.desconto_percentual) INTO result
  FROM public.cupons c
  WHERE c.codigo = v_code
    AND c.ativo = true
    AND (c.tipo_ingresso = p_tipo_ingresso OR c.tipo_ingresso = 'todos')
    AND (v_holder OR c.usos_atuais < c.limite_usos);
  IF result IS NULL THEN RETURN json_build_object('valid', false); END IF;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_cupom(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validate_cupom(text, text, text) TO anon, authenticated;