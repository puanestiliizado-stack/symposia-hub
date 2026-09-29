CREATE TABLE public.event_editions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  slug text NOT NULL UNIQUE,
  edicao integer NOT NULL UNIQUE,
  ano integer,
  status text NOT NULL DEFAULT 'ativo',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.event_editions TO authenticated;
GRANT ALL ON public.event_editions TO service_role;
ALTER TABLE public.event_editions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage event editions" ON public.event_editions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

INSERT INTO public.event_editions (id, nome, slug, edicao, ano, status) VALUES
 ('00000000-0000-0000-0000-000000000002','II Simpósio Piauiense de TEA e TDAH','ii-simposio',2,2026,'encerrado'),
 ('00000000-0000-0000-0000-000000000003','III Simpósio Piauiense de TEA e TDAH','iii-simposio',3,2027,'ativo');

ALTER TABLE public.inscritos ADD COLUMN edition_id uuid REFERENCES public.event_editions(id) DEFAULT '00000000-0000-0000-0000-000000000002';
ALTER TABLE public.leads ADD COLUMN edition_id uuid REFERENCES public.event_editions(id) DEFAULT '00000000-0000-0000-0000-000000000002';
ALTER TABLE public.prelaunch_interessados ADD COLUMN edition_id uuid REFERENCES public.event_editions(id) DEFAULT '00000000-0000-0000-0000-000000000003';
ALTER TABLE public.prelaunch_sugestoes ADD COLUMN edition_id uuid REFERENCES public.event_editions(id) DEFAULT '00000000-0000-0000-0000-000000000003';

UPDATE public.inscritos SET edition_id = '00000000-0000-0000-0000-000000000002' WHERE edition_id IS NULL;
UPDATE public.leads SET edition_id = '00000000-0000-0000-0000-000000000002' WHERE edition_id IS NULL;
UPDATE public.prelaunch_interessados SET edition_id = '00000000-0000-0000-0000-000000000003' WHERE edition_id IS NULL;
UPDATE public.prelaunch_sugestoes SET edition_id = '00000000-0000-0000-0000-000000000003' WHERE edition_id IS NULL;

CREATE INDEX idx_inscritos_edition ON public.inscritos(edition_id);
CREATE INDEX idx_leads_edition ON public.leads(edition_id);
CREATE INDEX idx_prelaunch_interessados_edition ON public.prelaunch_interessados(edition_id);
CREATE INDEX idx_prelaunch_sugestoes_edition ON public.prelaunch_sugestoes(edition_id);