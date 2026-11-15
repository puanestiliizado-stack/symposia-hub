CREATE OR REPLACE FUNCTION public.prelaunch_total_interessados(p_edition_id uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*)::int FROM public.prelaunch_interessados WHERE edition_id = p_edition_id;
$$;
REVOKE ALL ON FUNCTION public.prelaunch_total_interessados(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.prelaunch_total_interessados(uuid) TO anon, authenticated, service_role;