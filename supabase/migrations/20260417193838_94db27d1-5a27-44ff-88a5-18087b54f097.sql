-- =========================================================
-- PARTE 1: inscritos — FORCE RLS + bloqueio defensivo no INSERT
-- =========================================================

ALTER TABLE public.inscritos FORCE ROW LEVEL SECURITY;

-- Trigger BEFORE INSERT: força defaults seguros para usuários comuns
CREATE OR REPLACE FUNCTION public.enforce_safe_inscritos_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- service_role / system: livre
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;

  -- admins: livre
  IF public.has_role(auth.uid(), 'admin'::app_role) THEN
    RETURN NEW;
  END IF;

  -- Usuário comum: força valores seguros, ignorando o que o cliente mandou
  NEW.status_pagamento := 'pendente'::payment_status;
  NEW.email_enviado    := false;
  NEW.access_token     := gen_random_uuid()::text;
  NEW.cupom_codigo     := NULL;
  NEW.carteirinha_url  := NULL;
  NEW.user_id          := auth.uid();  -- só pode criar para si mesmo
  NEW.created_at       := now();

  -- valor e tipo_ingresso ficam, mas não há policy de INSERT para authenticated comum,
  -- então este caminho normalmente nem é alcançado por eles via API direta.
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_safe_inscritos_insert ON public.inscritos;
CREATE TRIGGER trg_enforce_safe_inscritos_insert
BEFORE INSERT ON public.inscritos
FOR EACH ROW
EXECUTE FUNCTION public.enforce_safe_inscritos_insert();

-- =========================================================
-- PARTE 2: user_roles — bloqueio definitivo de auto-escalonamento
-- =========================================================

ALTER TABLE public.user_roles FORCE ROW LEVEL SECURITY;

-- RESTRICTIVE: ninguém (nem admin) pode se auto-conceder a role 'admin'
DROP POLICY IF EXISTS "No self admin role insert" ON public.user_roles;
CREATE POLICY "No self admin role insert"
ON public.user_roles
AS RESTRICTIVE
FOR INSERT
TO authenticated
WITH CHECK (
  NOT (role = 'admin'::app_role AND user_id = auth.uid())
);

-- RESTRICTIVE: ninguém pode alterar a própria role para admin
DROP POLICY IF EXISTS "No self admin role update" ON public.user_roles;
CREATE POLICY "No self admin role update"
ON public.user_roles
AS RESTRICTIVE
FOR UPDATE
TO authenticated
USING (
  NOT (role = 'admin'::app_role AND user_id = auth.uid())
)
WITH CHECK (
  NOT (role = 'admin'::app_role AND user_id = auth.uid())
);

-- Reforça trigger existente também para UPDATE (já cobre INSERT)
DROP TRIGGER IF EXISTS trg_prevent_self_admin_escalation_upd ON public.user_roles;
CREATE TRIGGER trg_prevent_self_admin_escalation_upd
BEFORE UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_self_admin_escalation();

DROP TRIGGER IF EXISTS trg_prevent_self_admin_escalation_ins ON public.user_roles;
CREATE TRIGGER trg_prevent_self_admin_escalation_ins
BEFORE INSERT ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_self_admin_escalation();

-- =========================================================
-- PARTE 3: cupons — FORCE RLS + revoke residual
-- =========================================================

ALTER TABLE public.cupons FORCE ROW LEVEL SECURITY;

-- Garantir que não há SELECT residual para anon/authenticated comum
REVOKE SELECT ON TABLE public.cupons FROM anon, PUBLIC;
-- authenticated mantém o GRANT padrão da tabela, mas RLS sem policy SELECT para usuário comum
-- bloqueia leitura. Validação ocorre via validate_cupom (SECURITY DEFINER).

-- Garante que ninguém tem nenhuma policy SELECT pública
DROP POLICY IF EXISTS "Public can read active cupons" ON public.cupons;
DROP POLICY IF EXISTS "Anyone can read active cupons" ON public.cupons;

-- =========================================================
-- PARTE 4: storage.objects — sweep de policies antigas inseguras
-- =========================================================

-- Remove qualquer variante antiga aplicada a public/anon (idempotente)
DROP POLICY IF EXISTS "Carteirinhas publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Public can read carteirinhas" ON storage.objects;
DROP POLICY IF EXISTS "Anon can read carteirinhas" ON storage.objects;