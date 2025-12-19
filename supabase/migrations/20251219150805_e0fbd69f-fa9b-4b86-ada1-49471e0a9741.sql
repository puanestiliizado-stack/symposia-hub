-- Drop restrictive policies and recreate as permissive
DROP POLICY IF EXISTS "Anyone can insert leads" ON public.leads;
DROP POLICY IF EXISTS "Anyone can insert inscritos" ON public.inscritos;
DROP POLICY IF EXISTS "Anyone can insert pagamentos" ON public.pagamentos;

-- Recreate as PERMISSIVE policies (default)
CREATE POLICY "Anyone can insert leads"
ON public.leads FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Anyone can insert inscritos"
ON public.inscritos FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Anyone can insert pagamentos"
ON public.pagamentos FOR INSERT
TO anon, authenticated
WITH CHECK (true);