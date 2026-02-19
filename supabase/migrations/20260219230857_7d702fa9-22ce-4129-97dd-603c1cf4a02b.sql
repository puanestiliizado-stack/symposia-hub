
-- Remove public INSERT policy on leads (edge function uses service role)
DROP POLICY IF EXISTS "Anyone can insert leads" ON public.leads;

-- Create admin-only INSERT policy for leads
CREATE POLICY "Admins can insert leads"
ON public.leads
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Remove public INSERT policy on pagamentos (edge function uses service role)
DROP POLICY IF EXISTS "Anyone can insert pending pagamentos only" ON public.pagamentos;

-- Create admin-only INSERT policy for pagamentos
CREATE POLICY "Admins can insert pagamentos"
ON public.pagamentos
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
