ALTER TABLE public.inscritos ADD COLUMN IF NOT EXISTS presente boolean NOT NULL DEFAULT false;
CREATE INDEX IF NOT EXISTS idx_inscritos_presente ON public.inscritos(presente);