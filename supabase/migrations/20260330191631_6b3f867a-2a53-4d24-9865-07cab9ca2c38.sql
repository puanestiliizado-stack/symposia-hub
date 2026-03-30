
-- Allow admins to DELETE inscritos
CREATE POLICY "Admins can delete inscritos"
ON public.inscritos
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to DELETE pagamentos
CREATE POLICY "Admins can delete pagamentos"
ON public.pagamentos
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to DELETE leads
CREATE POLICY "Admins can delete leads"
ON public.leads
FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));
