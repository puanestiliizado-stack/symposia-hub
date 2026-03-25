
-- Drop the public SELECT policy that exposes sensitive data
DROP POLICY IF EXISTS "Users can view own inscrito by token" ON public.inscritos;

-- Create a security-definer function to fetch inscrito by access_token (returns only needed fields)
CREATE OR REPLACE FUNCTION public.get_inscrito_by_token(p_token text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'id', i.id,
    'nome', i.nome,
    'nome_cracha', i.nome_cracha,
    'email', i.email,
    'whatsapp', i.whatsapp,
    'tipo_ingresso', i.tipo_ingresso,
    'perfil', i.perfil,
    'valor', i.valor,
    'status_pagamento', i.status_pagamento,
    'created_at', i.created_at
  ) INTO result
  FROM public.inscritos i
  WHERE i.access_token = p_token;

  RETURN result;
END;
$$;
