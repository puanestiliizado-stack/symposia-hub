CREATE TABLE public.crm_acompanhamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_id uuid NOT NULL REFERENCES public.event_editions(id),
  email text NOT NULL,
  status text NOT NULL DEFAULT 'novo',
  anotacao text,
  atualizado_por uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (edition_id, email)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_acompanhamentos TO authenticated;
GRANT ALL ON public.crm_acompanhamentos TO service_role;
ALTER TABLE public.crm_acompanhamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage crm" ON public.crm_acompanhamentos FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER trg_crm_updated BEFORE UPDATE ON public.crm_acompanhamentos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();