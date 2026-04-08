DO $$
BEGIN
  -- Remove tables from realtime publication if they exist there
  IF EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'leads'
  ) THEN
    ALTER PUBLICATION supabase_realtime DROP TABLE public.leads;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'inscritos'
  ) THEN
    ALTER PUBLICATION supabase_realtime DROP TABLE public.inscritos;
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'pagamentos'
  ) THEN
    ALTER PUBLICATION supabase_realtime DROP TABLE public.pagamentos;
  END IF;
END $$;