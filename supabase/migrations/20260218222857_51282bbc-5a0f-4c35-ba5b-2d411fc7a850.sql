
-- Add column for student ID photo URL
ALTER TABLE public.inscritos ADD COLUMN carteirinha_url text;

-- Create storage bucket for student ID photos
INSERT INTO storage.buckets (id, name, public) VALUES ('carteirinhas', 'carteirinhas', true);

-- Anyone can upload to carteirinhas bucket (files stored by inscrito access_token)
CREATE POLICY "Anyone can upload carteirinha"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'carteirinhas');

-- Public read access for carteirinhas
CREATE POLICY "Public read carteirinhas"
ON storage.objects FOR SELECT
USING (bucket_id = 'carteirinhas');
