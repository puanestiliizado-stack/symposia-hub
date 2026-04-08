-- Storage INSERT policy for carteirinhas (admin-only)
CREATE POLICY "Admins can upload carteirinhas"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'carteirinhas'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Storage UPDATE policy for carteirinhas (admin-only)
CREATE POLICY "Admins can update carteirinhas"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);

-- Storage DELETE policy for carteirinhas (admin-only)
CREATE POLICY "Admins can delete carteirinhas"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'carteirinhas'
  AND public.has_role(auth.uid(), 'admin'::public.app_role)
);