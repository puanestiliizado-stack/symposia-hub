-- 1. Lock down sensitive SECURITY DEFINER functions: revoke from public/anon
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.validate_cupom(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.validate_cupom(text, text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.get_inscrito_by_token(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_inscrito_by_token(text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.increment_cupom_uso(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_cupom_uso(uuid) TO service_role;

-- 2. Storage: explicit policies for carteirinhas bucket
-- Block direct client uploads (uploads happen via edge function with service role, which bypasses RLS)
DROP POLICY IF EXISTS "No direct uploads to carteirinhas" ON storage.objects;
CREATE POLICY "No direct uploads to carteirinhas"
ON storage.objects FOR INSERT
TO authenticated, anon
WITH CHECK (bucket_id <> 'carteirinhas');

-- Block direct updates to carteirinhas files (immutable)
DROP POLICY IF EXISTS "No updates to carteirinhas" ON storage.objects;
CREATE POLICY "No updates to carteirinhas"
ON storage.objects FOR UPDATE
TO authenticated, anon
USING (bucket_id <> 'carteirinhas');

-- Allow admins to delete carteirinhas if needed
DROP POLICY IF EXISTS "Admins can delete carteirinhas" ON storage.objects;
CREATE POLICY "Admins can delete carteirinhas"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND public.has_role(auth.uid(), 'admin'::app_role)
);

-- 3. Profiles: explicit admin SELECT policy (consistency)
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));