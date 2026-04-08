-- Allow authenticated users to view only their own carteirinha files
CREATE POLICY "Users can view own carteirinha"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND EXISTS (
    SELECT 1 FROM public.inscritos
    WHERE inscritos.user_id = auth.uid()
      AND inscritos.carteirinha_url IS NOT NULL
      AND storage.objects.name = inscritos.carteirinha_url
  )
);