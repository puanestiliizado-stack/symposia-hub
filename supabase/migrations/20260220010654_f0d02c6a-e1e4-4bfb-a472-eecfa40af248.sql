-- Remove anonymous upload policy from carteirinhas bucket
DROP POLICY IF EXISTS "Anyone can upload carteirinha" ON storage.objects;