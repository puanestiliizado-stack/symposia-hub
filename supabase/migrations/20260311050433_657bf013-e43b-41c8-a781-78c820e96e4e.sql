
CREATE TABLE public.cupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL UNIQUE,
  desconto_percentual numeric NOT NULL DEFAULT 15,
  tipo_ingresso text NOT NULL DEFAULT 'vip',
  limite_usos integer NOT NULL DEFAULT 60,
  usos_atuais integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.cupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage cupons" ON public.cupons
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Public can read active cupons" ON public.cupons
  FOR SELECT TO public
  USING (ativo = true);

ALTER TABLE public.inscritos ADD COLUMN cupom_codigo text DEFAULT NULL;

INSERT INTO public.cupons (codigo, desconto_percentual, tipo_ingresso, limite_usos)
VALUES ('SIMPOSIO15', 15, 'vip', 60);
