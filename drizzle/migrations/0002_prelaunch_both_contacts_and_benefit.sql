ALTER TABLE public.prelaunch_interessados DROP CONSTRAINT IF EXISTS prelaunch_interessados_canal_contato_check;
ALTER TABLE public.prelaunch_interessados ADD CONSTRAINT prelaunch_interessados_contato_check
  CHECK (canal IN ('email','whatsapp') AND (email IS NOT NULL OR whatsapp IS NOT NULL));

CREATE UNIQUE INDEX IF NOT EXISTS prelaunch_interessados_edition_email_uq ON public.prelaunch_interessados (edition_id, lower(email)) WHERE email IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS prelaunch_interessados_edition_whatsapp_uq ON public.prelaunch_interessados (edition_id, whatsapp) WHERE whatsapp IS NOT NULL;

CREATE TABLE public.prelaunch_beneficio_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  edition_id uuid NOT NULL REFERENCES public.event_editions(id),
  interessado_id uuid NOT NULL UNIQUE REFERENCES public.prelaunch_interessados(id),
  posicao integer NOT NULL CHECK (posicao BETWEEN 1 AND 100),
  desconto_percentual numeric NOT NULL DEFAULT 15,
  atribuido_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (edition_id, posicao)
);
GRANT SELECT ON public.prelaunch_beneficio_ledger TO authenticated;
GRANT ALL ON public.prelaunch_beneficio_ledger TO service_role;
ALTER TABLE public.prelaunch_beneficio_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view benefit ledger" ON public.prelaunch_beneficio_ledger FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Backfill: real existing III pre-registrations with consent, ordered by created_at, id
INSERT INTO public.prelaunch_beneficio_ledger (edition_id, interessado_id, posicao, atribuido_em)
SELECT edition_id, id, row_number() OVER (ORDER BY created_at, id), created_at
FROM public.prelaunch_interessados
WHERE edition_id = '00000000-0000-0000-0000-000000000003' AND consentimento = true
ORDER BY created_at, id LIMIT 100;

CREATE OR REPLACE FUNCTION public.register_prelaunch_interest(
  p_edition_id uuid, p_primeiro_nome text, p_canal text, p_email text, p_whatsapp text, p_cidade_uf text,
  p_consentimento_versao text, p_utm_source text, p_utm_medium text, p_utm_campaign text, p_utm_content text, p_utm_term text)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid; v_used int; v_pos int;
BEGIN
  INSERT INTO public.prelaunch_interessados (edition_id, primeiro_nome, canal, email, whatsapp, cidade_uf, consentimento, consentimento_em, consentimento_versao,
    utm_source, utm_medium, utm_campaign, utm_content, utm_term)
  VALUES (p_edition_id, p_primeiro_nome, p_canal, lower(p_email), p_whatsapp, p_cidade_uf, true, now(), p_consentimento_versao,
    p_utm_source, p_utm_medium, p_utm_campaign, p_utm_content, p_utm_term)
  ON CONFLICT DO NOTHING RETURNING id INTO v_id;

  IF v_id IS NULL THEN
    RETURN json_build_object('status', 'duplicate');
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('prelaunch_benefit:' || p_edition_id::text));
  SELECT count(*) INTO v_used FROM public.prelaunch_beneficio_ledger WHERE edition_id = p_edition_id;
  IF v_used < 100 THEN
    v_pos := v_used + 1;
    INSERT INTO public.prelaunch_beneficio_ledger (edition_id, interessado_id, posicao) VALUES (p_edition_id, v_id, v_pos);
  END IF;
  RETURN json_build_object('status', 'created', 'beneficio', v_pos IS NOT NULL);
END $$;
REVOKE ALL ON FUNCTION public.register_prelaunch_interest(uuid,text,text,text,text,text,text,text,text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_prelaunch_interest(uuid,text,text,text,text,text,text,text,text,text,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.prelaunch_beneficio_restante(p_edition_id uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT greatest(0, 100 - count(*))::int FROM public.prelaunch_beneficio_ledger WHERE edition_id = p_edition_id
$$;
REVOKE ALL ON FUNCTION public.prelaunch_beneficio_restante(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.prelaunch_beneficio_restante(uuid) TO anon, authenticated, service_role;