
-- Add user_id column to inscritos (nullable to support existing records)
ALTER TABLE public.inscritos ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create index for faster lookups
CREATE INDEX idx_inscritos_user_id ON public.inscritos(user_id);

-- RLS: Users can view their own inscriptions (by user_id)
CREATE POLICY "Users can view own inscritos"
ON public.inscritos
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- RLS: Users can update their own inscription data (nome, email, whatsapp, nome_cracha)
CREATE POLICY "Users can update own inscritos"
ON public.inscritos
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());
