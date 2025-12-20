-- 1. Add access_token column to inscritos for secure page access
ALTER TABLE public.inscritos 
ADD COLUMN access_token TEXT UNIQUE DEFAULT gen_random_uuid()::text;

-- 2. Add RLS policy for users to view their own inscrito by access_token
CREATE POLICY "Users can view own inscrito by token" 
ON public.inscritos 
FOR SELECT
USING (access_token = current_setting('request.headers', true)::json->>'x-access-token');

-- 3. REMOVE the dangerous "Users can insert own role" policy that allows privilege escalation
DROP POLICY IF EXISTS "Users can insert own role" ON public.user_roles;

-- 4. FIX pagamentos: Drop old INSERT policy and create one that only allows pending payments
DROP POLICY IF EXISTS "Anyone can insert pagamentos" ON public.pagamentos;

CREATE POLICY "Anyone can insert pending pagamentos only" 
ON public.pagamentos 
FOR INSERT 
WITH CHECK (status = 'pendente');