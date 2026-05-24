
-- Tabela de certificados emitidos
CREATE TABLE IF NOT EXISTS public.certificados_emitidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inscrito_id uuid NOT NULL REFERENCES public.inscritos(id) ON DELETE CASCADE,
  nome text NOT NULL,
  cpf text,
  email text NOT NULL,
  certificate_token text NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  pdf_url text,
  pdf_path text,
  emitido_em timestamptz NOT NULL DEFAULT now(),
  emitido_por uuid,
  enviado_email_em timestamptz,
  status_envio text NOT NULL DEFAULT 'pendente',
  erro_envio text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_certificados_emitidos_inscrito ON public.certificados_emitidos(inscrito_id);
CREATE INDEX IF NOT EXISTS idx_certificados_emitidos_token ON public.certificados_emitidos(certificate_token);

ALTER TABLE public.certificados_emitidos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage certificados emitidos"
  ON public.certificados_emitidos FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_certificados_emitidos_updated
  BEFORE UPDATE ON public.certificados_emitidos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Bucket privado para PDFs
INSERT INTO storage.buckets (id, name, public)
VALUES ('certificados', 'certificados', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Admins select certificados storage"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'certificados' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins insert certificados storage"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'certificados' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins update certificados storage"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'certificados' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins delete certificados storage"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'certificados' AND public.has_role(auth.uid(), 'admin'::app_role));

-- RPC pública para validar certificado oficial pelo certificate_token
-- Retorna apenas dados não-sensíveis (nome, perfil, ingresso, datas). NUNCA CPF/email/whatsapp.
CREATE OR REPLACE FUNCTION public.verificar_certificado_oficial(p_token text)
RETURNS json
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c public.certificados_emitidos%ROWTYPE;
  i public.inscritos%ROWTYPE;
BEGIN
  IF p_token IS NULL OR length(trim(p_token)) < 8 THEN
    RETURN json_build_object('valid', false, 'reason', 'token_invalido');
  END IF;

  SELECT * INTO c FROM public.certificados_emitidos WHERE certificate_token = p_token;
  IF NOT FOUND THEN
    -- Fallback: aceita access_token do inscrito para compat com certificados antigos
    SELECT * INTO i FROM public.inscritos WHERE access_token = p_token;
    IF NOT FOUND THEN
      RETURN json_build_object('valid', false, 'reason', 'nao_encontrado');
    END IF;
    IF i.status_pagamento <> 'aprovado'::payment_status THEN
      RETURN json_build_object('valid', false, 'reason', 'pagamento_nao_aprovado');
    END IF;
    RETURN json_build_object(
      'valid', true,
      'nome', i.nome,
      'perfil', i.perfil,
      'tipo_ingresso', i.tipo_ingresso,
      'status_pagamento', i.status_pagamento,
      'presente', i.presente,
      'data_inscricao', i.created_at,
      'data_emissao', i.data_confirmacao_pagamento,
      'fonte', 'legado'
    );
  END IF;

  SELECT * INTO i FROM public.inscritos WHERE id = c.inscrito_id;
  IF NOT FOUND OR i.status_pagamento <> 'aprovado'::payment_status THEN
    RETURN json_build_object('valid', false, 'reason', 'pagamento_nao_aprovado');
  END IF;

  RETURN json_build_object(
    'valid', true,
    'nome', c.nome,
    'perfil', i.perfil,
    'tipo_ingresso', i.tipo_ingresso,
    'status_pagamento', i.status_pagamento,
    'presente', i.presente,
    'data_inscricao', i.created_at,
    'data_emissao', c.emitido_em,
    'fonte', 'oficial'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.verificar_certificado_oficial(text) TO anon, authenticated;
