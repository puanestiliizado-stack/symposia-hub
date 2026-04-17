-- =========================================================
-- SECURITY HARDENING MIGRATION (idempotent)
-- =========================================================

-- ---------------------------------------------------------
-- 1) Helper: is_admin() (SECURITY DEFINER, stable)
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'admin'::app_role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, service_role;

-- ---------------------------------------------------------
-- 2) user_roles: lock down privileges
-- ---------------------------------------------------------
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles FORCE ROW LEVEL SECURITY;

-- Revoke any direct write privileges from regular roles
REVOKE INSERT, UPDATE, DELETE ON TABLE public.user_roles FROM anon, authenticated, PUBLIC;
-- SELECT stays controlled by RLS policies only

-- Ensure anti-self-escalation trigger is in place
DROP TRIGGER IF EXISTS trg_prevent_self_admin_escalation ON public.user_roles;
CREATE TRIGGER trg_prevent_self_admin_escalation
BEFORE INSERT OR UPDATE ON public.user_roles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_self_admin_escalation();

-- ---------------------------------------------------------
-- 3) Storage: carteirinhas bucket — remove public-role policies
-- ---------------------------------------------------------

-- Drop ANY existing policy on storage.objects that targets the carteirinhas bucket
-- (we recreate them below restricted to authenticated)
DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT polname
    FROM pg_policy
    WHERE polrelid = 'storage.objects'::regclass
      AND (
        polname ILIKE '%carteirinha%'
        OR polname ILIKE '%carteirinhas%'
      )
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.polname);
  END LOOP;
END $$;

-- Also drop the previous "No direct uploads" / generic policies we want to redefine
DROP POLICY IF EXISTS "No direct uploads to carteirinhas" ON storage.objects;
DROP POLICY IF EXISTS "No direct updates to carteirinhas" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete carteirinhas" ON storage.objects;
DROP POLICY IF EXISTS "Users can read own carteirinha" ON storage.objects;
DROP POLICY IF EXISTS "Admins can read carteirinhas" ON storage.objects;

-- SELECT: owner reads own file (path prefix = auth.uid())
CREATE POLICY "carteirinhas_select_own"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- SELECT: admin reads all
CREATE POLICY "carteirinhas_select_admin"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND public.is_admin(auth.uid())
);

-- INSERT: block all client-side uploads to carteirinhas (only service_role bypasses RLS)
CREATE POLICY "carteirinhas_block_client_insert"
ON storage.objects
FOR INSERT
TO authenticated, anon
WITH CHECK (bucket_id <> 'carteirinhas');

-- UPDATE: block all client-side updates
CREATE POLICY "carteirinhas_block_client_update"
ON storage.objects
FOR UPDATE
TO authenticated, anon
USING (bucket_id <> 'carteirinhas')
WITH CHECK (bucket_id <> 'carteirinhas');

-- DELETE: only admins
CREATE POLICY "carteirinhas_delete_admin"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND public.is_admin(auth.uid())
);

-- Ensure bucket is private
UPDATE storage.buckets SET public = false WHERE id = 'carteirinhas';