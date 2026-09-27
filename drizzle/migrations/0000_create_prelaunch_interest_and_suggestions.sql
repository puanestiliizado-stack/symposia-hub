CREATE TABLE public.prelaunch_interessados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  primeiro_nome text NOT NULL CHECK (char_length(primeiro_nome) BETWEEN 2 AND 80),
  canal text NOT NULL CHECK (canal IN ('whatsapp', 'email')),
  email text,
  whatsapp text,
  cidade_uf text CHECK (cidade_uf IS NULL OR char_length(cidade_uf) <= 120),
  consentimento boolean NOT NULL DEFAULT false,
  consentimento_em timestamptz,
  consentimento_versao text NOT NULL,
  comunicacoes_ativas boolean NOT NULL DEFAULT true,
  cancelado_em timestamptz,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT prelaunch_interessados_canal_contato_check CHECK (
    (canal = 'email' AND email IS NOT NULL AND whatsapp IS NULL)
    OR (canal = 'whatsapp' AND whatsapp IS NOT NULL AND email IS NULL)
  )
);
GRANT SELECT, UPDATE, DELETE ON public.prelaunch_interessados TO authenticated;
GRANT ALL ON public.prelaunch_interessados TO service_role;
ALTER TABLE public.prelaunch_interessados ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view prelaunch interessados"
ON public.prelaunch_interessados FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can update prelaunch interessados"
ON public.prelaunch_interessados FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can delete prelaunch interessados"
ON public.prelaunch_interessados FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE UNIQUE INDEX prelaunch_interessados_email_unique
ON public.prelaunch_interessados (lower(email)) WHERE email IS NOT NULL;
CREATE UNIQUE INDEX prelaunch_interessados_whatsapp_unique
ON public.prelaunch_interessados (whatsapp) WHERE whatsapp IS NOT NULL;
CREATE INDEX prelaunch_interessados_created_at_idx ON public.prelaunch_interessados (created_at DESC);
CREATE TRIGGER trg_prelaunch_interessados_updated_at
BEFORE UPDATE ON public.prelaunch_interessados
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TABLE public.prelaunch_sugestoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  categoria text NOT NULL CHECK (categoria IN ('tema_palestra', 'pergunta_debate', 'oficina_atividade', 'palestrante_area', 'acolhimento_acessibilidade', 'acao_social', 'outra_ideia')),
  sugestao text NOT NULL CHECK (char_length(sugestao) BETWEEN 10 AND 1500),
  nome text CHECK (nome IS NULL OR char_length(nome) <= 100),
  status text NOT NULL DEFAULT 'nova' CHECK (status IN ('nova', 'em_analise', 'considerada', 'arquivada')),
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE, DELETE ON public.prelaunch_sugestoes TO authenticated;
GRANT ALL ON public.prelaunch_sugestoes TO service_role;
ALTER TABLE public.prelaunch_sugestoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view prelaunch sugestoes"
ON public.prelaunch_sugestoes FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can update prelaunch sugestoes"
ON public.prelaunch_sugestoes FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins can delete prelaunch sugestoes"
ON public.prelaunch_sugestoes FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE INDEX prelaunch_sugestoes_status_created_at_idx ON public.prelaunch_sugestoes (status, created_at DESC);
CREATE INDEX prelaunch_sugestoes_categoria_idx ON public.prelaunch_sugestoes (categoria);
CREATE TRIGGER trg_prelaunch_sugestoes_updated_at
BEFORE UPDATE ON public.prelaunch_sugestoes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();