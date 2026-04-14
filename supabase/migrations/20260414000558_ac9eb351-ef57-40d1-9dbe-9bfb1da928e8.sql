-- Fix Marizete: pagamento aprovado but inscrito still pendente
UPDATE public.inscritos 
SET status_pagamento = 'aprovado' 
WHERE id = '396b3190-5d90-4082-8a62-f32c4585a394' 
AND status_pagamento = 'pendente';

-- Create a trigger to auto-sync inscrito status when pagamento is updated to aprovado
CREATE OR REPLACE FUNCTION public.sync_inscrito_on_payment_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.status = 'aprovado' AND (OLD.status IS NULL OR OLD.status != 'aprovado') THEN
    UPDATE public.inscritos SET status_pagamento = 'aprovado' WHERE id = NEW.inscrito_id;
    UPDATE public.leads SET status = 'convertido' WHERE inscrito_id = NEW.inscrito_id;
  END IF;
  IF NEW.status = 'cancelado' AND (OLD.status IS NULL OR OLD.status != 'cancelado') THEN
    UPDATE public.inscritos SET status_pagamento = 'cancelado' WHERE id = NEW.inscrito_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_inscrito_on_payment_update
AFTER INSERT OR UPDATE ON public.pagamentos
FOR EACH ROW
EXECUTE FUNCTION public.sync_inscrito_on_payment_update();