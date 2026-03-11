
CREATE OR REPLACE FUNCTION public.increment_cupom_uso(cupom_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.cupons
  SET usos_atuais = usos_atuais + 1
  WHERE id = cupom_id;
$$;
