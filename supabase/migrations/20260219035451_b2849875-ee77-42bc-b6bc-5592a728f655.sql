-- Make carteirinhas bucket private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'carteirinhas';

-- Remove public read policy
DROP POLICY IF EXISTS "Public read carteirinhas" ON storage.objects;

-- Add admin-only read policy
CREATE POLICY "Admins can view carteirinhas"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'carteirinhas' AND
  public.has_role(auth.uid(), 'admin'::app_role)
);