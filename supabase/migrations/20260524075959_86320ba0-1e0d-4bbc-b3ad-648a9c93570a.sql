
INSERT INTO storage.buckets (id, name, public)
VALUES ('certificate-template', 'certificate-template', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read certificate template" ON storage.objects;
CREATE POLICY "Public read certificate template"
ON storage.objects FOR SELECT
USING (bucket_id = 'certificate-template');

DROP POLICY IF EXISTS "Admins insert certificate template" ON storage.objects;
CREATE POLICY "Admins insert certificate template"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'certificate-template' AND public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Admins update certificate template" ON storage.objects;
CREATE POLICY "Admins update certificate template"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'certificate-template' AND public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (bucket_id = 'certificate-template' AND public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Admins delete certificate template" ON storage.objects;
CREATE POLICY "Admins delete certificate template"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'certificate-template' AND public.has_role(auth.uid(), 'admin'::public.app_role));
