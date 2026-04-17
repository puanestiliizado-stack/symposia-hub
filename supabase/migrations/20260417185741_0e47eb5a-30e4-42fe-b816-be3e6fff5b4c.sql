CREATE OR REPLACE FUNCTION public.block_sensitive_inscritos_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF NEW.status_pagamento IS DISTINCT FROM OLD.status_pagamento
     OR NEW.valor IS DISTINCT FROM OLD.valor
     OR NEW.cupom_codigo IS DISTINCT FROM OLD.cupom_codigo
     OR NEW.access_token IS DISTINCT FROM OLD.access_token THEN
    RAISE EXCEPTION 'Campos sensíveis não podem ser alterados por este fluxo.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_block_sensitive_inscritos_update ON public.inscritos;

CREATE TRIGGER trg_block_sensitive_inscritos_update
BEFORE UPDATE ON public.inscritos
FOR EACH ROW
WHEN (current_user IN ('anon', 'authenticated'))
EXECUTE FUNCTION public.block_sensitive_inscritos_update();