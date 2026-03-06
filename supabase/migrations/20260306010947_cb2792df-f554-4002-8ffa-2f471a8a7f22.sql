ALTER TABLE public.pagamentos
  ADD COLUMN IF NOT EXISTS status_detail text,
  ADD COLUMN IF NOT EXISTS motivo_recusa text;