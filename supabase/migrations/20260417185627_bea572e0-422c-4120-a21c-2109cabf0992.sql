-- Ensure RLS is enabled (already is, but defensive)
ALTER TABLE public.inscritos ENABLE ROW LEVEL SECURITY;

-- Drop the broad user UPDATE policy
DROP POLICY IF EXISTS "Users can update own inscritos" ON public.inscritos;

-- Revoke generic table-wide UPDATE from anon/authenticated
REVOKE UPDATE ON TABLE public.inscritos FROM anon, authenticated;

-- Grant column-level UPDATE only on safe columns
GRANT UPDATE (nome, nome_cracha, email, whatsapp) ON TABLE public.inscritos TO authenticated;

-- Recreate owner UPDATE policy (column grants above + trigger protect_inscritos_columns enforce safety)
CREATE POLICY "Users can update own inscritos safe columns"
ON public.inscritos
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());