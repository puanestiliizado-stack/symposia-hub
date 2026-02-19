
-- Remove public INSERT policy (edge function uses service role, bypasses RLS)
DROP POLICY IF EXISTS "Anyone can insert inscritos" ON public.inscritos;

-- Create admin-only INSERT policy
CREATE POLICY "Admins can insert inscritos"
ON public.inscritos
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
