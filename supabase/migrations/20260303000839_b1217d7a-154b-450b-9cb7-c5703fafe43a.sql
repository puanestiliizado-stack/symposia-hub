
-- Add email column to leads table
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS email text;

-- Add inscrito_id to link lead to inscrito
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS inscrito_id uuid REFERENCES public.inscritos(id) ON DELETE SET NULL;
