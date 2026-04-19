-- Drop redundant trigger that silently reverts admin changes
DROP TRIGGER IF EXISTS trg_protect_inscritos_columns ON public.inscritos;

-- Recreate block_sensitive_inscritos_update to be the single source of truth
CREATE OR REPLACE FUNCTION public.block_sensitive_inscritos_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Allow service role / system contexts (no auth uid)
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- Allow admins to modify everything
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;

  -- Regular users: silently preserve sensitive columns instead of raising
  -- (so the safe column update policy still works)
  NEW.status_pagamento := OLD.status_pagamento;
  NEW.valor            := OLD.valor;
  NEW.tipo_ingresso    := OLD.tipo_ingresso;
  NEW.access_token     := OLD.access_token;
  NEW.cupom_codigo     := OLD.cupom_codigo;
  NEW.user_id          := OLD.user_id;
  NEW.perfil           := OLD.perfil;
  NEW.cpf              := OLD.cpf;
  NEW.carteirinha_url  := OLD.carteirinha_url;
  NEW.email_enviado    := OLD.email_enviado;
  NEW.id               := OLD.id;
  NEW.created_at       := OLD.created_at;

  RETURN NEW;
END;
$function$;