
-- RLS: Users can view payments for their own inscriptions
CREATE POLICY "Users can view own pagamentos"
ON public.pagamentos
FOR SELECT
TO authenticated
USING (
  inscrito_id IN (
    SELECT id FROM public.inscritos WHERE user_id = auth.uid()
  )
);
