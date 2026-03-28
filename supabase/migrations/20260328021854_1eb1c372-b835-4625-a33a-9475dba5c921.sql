-- Drop the permissive UPDATE policy that allows changing any column
DROP POLICY "Users can update own inscritos" ON public.inscritos;

-- Recreate with same access but add a trigger to protect sensitive columns
CREATE POLICY "Users can update own inscritos"
ON public.inscritos
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Create a trigger function that prevents users from modifying sensitive columns
CREATE OR REPLACE FUNCTION public.protect_inscritos_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- If the user is an admin, allow all changes
  IF has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;

  -- For regular users, preserve sensitive columns (cannot be changed)
  NEW.access_token := OLD.access_token;
  NEW.user_id := OLD.user_id;
  NEW.valor := OLD.valor;
  NEW.status_pagamento := OLD.status_pagamento;
  NEW.tipo_ingresso := OLD.tipo_ingresso;
  NEW.cupom_codigo := OLD.cupom_codigo;
  NEW.email_enviado := OLD.email_enviado;
  NEW.cpf := OLD.cpf;
  NEW.carteirinha_url := OLD.carteirinha_url;
  NEW.perfil := OLD.perfil;
  NEW.created_at := OLD.created_at;
  NEW.id := OLD.id;

  -- Only nome, nome_cracha, email, whatsapp can be changed by the user
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_inscritos_columns
BEFORE UPDATE ON public.inscritos
FOR EACH ROW
EXECUTE FUNCTION public.protect_inscritos_columns();