-- =========================================================
-- HARDENING: inscritos — column-level UPDATE restrictions
-- =========================================================

-- 1) Revoke broad UPDATE on inscritos from regular roles
REVOKE UPDATE ON TABLE public.inscritos FROM anon, authenticated, PUBLIC;

-- 2) Grant UPDATE only on safe, user-editable columns
GRANT UPDATE (nome, nome_cracha, email, whatsapp)
  ON TABLE public.inscritos
  TO authenticated;

-- 3) Recreate the user UPDATE policy with explicit safe-column scope
DROP POLICY IF EXISTS "Users can update own inscritos safe columns" ON public.inscritos;

CREATE POLICY "Users can update own inscritos safe columns"
ON public.inscritos
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- 4) Defensive trigger: block sensitive column changes from non-admin contexts
--    (admins and service_role bypass via auth.uid() IS NULL or has_role check)
CREATE OR REPLACE FUNCTION public.block_sensitive_inscritos_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Allow service role / system contexts (no auth uid)
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- Allow admins to modify everything
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;

  -- For regular authenticated users: block any change to sensitive columns
  IF NEW.status_pagamento IS DISTINCT FROM OLD.status_pagamento
     OR NEW.valor             IS DISTINCT FROM OLD.valor
     OR NEW.tipo_ingresso     IS DISTINCT FROM OLD.tipo_ingresso
     OR NEW.access_token      IS DISTINCT FROM OLD.access_token
     OR NEW.cupom_codigo      IS DISTINCT FROM OLD.cupom_codigo
     OR NEW.user_id           IS DISTINCT FROM OLD.user_id
     OR NEW.perfil            IS DISTINCT FROM OLD.perfil
     OR NEW.cpf               IS DISTINCT FROM OLD.cpf
     OR NEW.carteirinha_url   IS DISTINCT FROM OLD.carteirinha_url
     OR NEW.email_enviado     IS DISTINCT FROM OLD.email_enviado
     OR NEW.id                IS DISTINCT FROM OLD.id
     OR NEW.created_at        IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Campos sensíveis não podem ser alterados por este fluxo.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_block_sensitive_inscritos_update ON public.inscritos;
CREATE TRIGGER trg_block_sensitive_inscritos_update
BEFORE UPDATE ON public.inscritos
FOR EACH ROW
EXECUTE FUNCTION public.block_sensitive_inscritos_update();