ALTER TABLE public.cupons ADD COLUMN IF NOT EXISTS edition_id uuid REFERENCES public.event_editions(id);
ALTER TABLE public.cupons ADD COLUMN IF NOT EXISTS prelaunch_interessado_id uuid UNIQUE REFERENCES public.prelaunch_interessados(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.validate_cupom(p_codigo text, p_tipo_ingresso text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result json;
BEGIN
  SELECT json_build_object('valid', true, 'desconto_percentual', c.desconto_percentual) INTO result
  FROM public.cupons c
  WHERE c.codigo = upper(trim(p_codigo))
    AND c.ativo = true
    AND (c.tipo_ingresso = p_tipo_ingresso OR c.tipo_ingresso = 'todos')
    AND c.usos_atuais < c.limite_usos;
  IF result IS NULL THEN RETURN json_build_object('valid', false); END IF;
  RETURN result;
END;
$$;