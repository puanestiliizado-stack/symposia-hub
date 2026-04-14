-- Fix the protect_inscritos_columns function to allow service role (auth.uid() IS NULL)
CREATE OR REPLACE FUNCTION public.protect_inscritos_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- If auth.uid() is NULL (service role / system), allow all changes
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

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

-- Now fix Marizete
UPDATE public.inscritos SET status_pagamento = 'aprovado' WHERE id = '396b3190-5d90-4082-8a62-f32c4585a394';