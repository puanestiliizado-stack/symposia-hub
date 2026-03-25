
DROP POLICY IF EXISTS "Public can read active cupons" ON public.cupons;

CREATE OR REPLACE FUNCTION public.validate_cupom(p_codigo text, p_tipo_ingresso text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'valid', true,
    'desconto_percentual', c.desconto_percentual
  ) INTO result
  FROM public.cupons c
  WHERE c.codigo = upper(trim(p_codigo))
    AND c.ativo = true
    AND c.tipo_ingresso = p_tipo_ingresso
    AND c.usos_atuais < c.limite_usos;

  IF result IS NULL THEN
    RETURN json_build_object('valid', false);
  END IF;

  RETURN result;
END;
$$;
