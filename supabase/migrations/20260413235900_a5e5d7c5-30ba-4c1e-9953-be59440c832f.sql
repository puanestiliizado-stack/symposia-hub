CREATE UNIQUE INDEX IF NOT EXISTS idx_pagamentos_referencia_externa_unique 
ON public.pagamentos (referencia_externa) 
WHERE referencia_externa IS NOT NULL;