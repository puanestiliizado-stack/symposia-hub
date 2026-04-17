-- Recreate admin carteirinhas SELECT policy scoped to authenticated only
DROP POLICY IF EXISTS "Administradores podem visualizar carteirinhas" ON storage.objects;

CREATE POLICY "Administradores podem visualizar carteirinhas"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND has_role(auth.uid(), 'admin'::app_role)
);

-- Ensure user can view their own carteirinha (folder convention: <auth.uid()>/...)
DROP POLICY IF EXISTS "Usuário pode ver a própria carteirinha" ON storage.objects;

CREATE POLICY "Usuário pode ver a própria carteirinha"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND (storage.foldername(name))[1] = auth.uid()::text
);