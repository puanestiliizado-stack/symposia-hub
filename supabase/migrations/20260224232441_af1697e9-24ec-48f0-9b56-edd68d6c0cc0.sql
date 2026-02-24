
-- Add email_enviado column to track email delivery
ALTER TABLE public.inscritos 
ADD COLUMN email_enviado boolean NOT NULL DEFAULT false;

-- Mark existing inscritos with approved payment as email sent (they likely received)
UPDATE public.inscritos SET email_enviado = true WHERE status_pagamento = 'aprovado';
