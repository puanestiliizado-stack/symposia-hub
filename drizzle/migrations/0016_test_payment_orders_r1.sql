CREATE TABLE public.test_payment_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL,
  owner_email text NOT NULL,
  amount_brl numeric(10,2) NOT NULL DEFAULT 1.00 CHECK (amount_brl = 1.00),
  currency text NOT NULL DEFAULT 'BRL' CHECK (currency = 'BRL'),
  status text NOT NULL DEFAULT 'created' CHECK (status IN ('created','pending','approved','rejected','expired')),
  mp_preference_id text,
  mp_init_point text,
  mp_payment_id text UNIQUE,
  idempotency_key uuid NOT NULL DEFAULT gen_random_uuid(),
  approved_at timestamptz,
  email_status text NOT NULL DEFAULT 'not_sent' CHECK (email_status IN ('not_sent','sending','submitted','failed')),
  email_provider_id text,
  email_locked_until timestamptz,
  email_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX test_orders_one_active ON public.test_payment_orders(owner_user_id) WHERE status IN ('created','pending','approved');
CREATE UNIQUE INDEX test_orders_one_approved ON public.test_payment_orders(owner_user_id) WHERE status = 'approved';
GRANT SELECT ON public.test_payment_orders TO authenticated;
GRANT ALL ON public.test_payment_orders TO service_role;
ALTER TABLE public.test_payment_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Dono le o proprio teste" ON public.test_payment_orders FOR SELECT TO authenticated USING (owner_user_id = auth.uid());
CREATE TRIGGER trg_test_orders_updated BEFORE UPDATE ON public.test_payment_orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE OR REPLACE FUNCTION public.reserve_test_order(p_user uuid, p_email text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
DECLARE o public.test_payment_orders%ROWTYPE;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext('test_r1:'||p_user::text));
 IF EXISTS(SELECT 1 FROM public.test_payment_orders WHERE owner_user_id=p_user AND status='approved') THEN RETURN jsonb_build_object('state','finalizado'); END IF;
 UPDATE public.test_payment_orders SET status='expired' WHERE owner_user_id=p_user AND status='created' AND created_at < now()-interval '30 minutes';
 SELECT * INTO o FROM public.test_payment_orders WHERE owner_user_id=p_user AND status IN ('created','pending');
 IF FOUND THEN RETURN jsonb_build_object('state', CASE WHEN o.status='pending' THEN 'pending' ELSE 'existing' END,'id',o.id,'init_point',o.mp_init_point); END IF;
 INSERT INTO public.test_payment_orders(owner_user_id,owner_email) VALUES(p_user,lower(p_email)) RETURNING * INTO o;
 RETURN jsonb_build_object('state','new','id',o.id);
END $$;

CREATE OR REPLACE FUNCTION public.apply_test_payment(p_order uuid, p_payment_id text, p_status text, p_amount numeric, p_currency text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
DECLARE o public.test_payment_orders%ROWTYPE; s text;
BEGIN
 SELECT * INTO o FROM public.test_payment_orders WHERE id=p_order FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'TEST_ORDER_MISSING'; END IF;
 IF p_amount <> 1.00 OR p_currency <> 'BRL' OR p_payment_id !~ '^[0-9]+$' THEN RAISE EXCEPTION 'TEST_PAYMENT_MISMATCH'; END IF;
 IF o.status='approved' THEN RETURN jsonb_build_object('status','approved','newly_approved',false); END IF;
 IF o.status='expired' AND p_status<>'approved' THEN RETURN jsonb_build_object('status','expired','newly_approved',false); END IF;
 s := CASE WHEN p_status='approved' THEN 'approved' WHEN p_status IN ('rejected','cancelled','refunded','charged_back') THEN 'rejected' ELSE 'pending' END;
 IF s='approved' AND EXISTS(SELECT 1 FROM public.test_payment_orders WHERE owner_user_id=o.owner_user_id AND status='approved') THEN RETURN jsonb_build_object('status','approved','newly_approved',false); END IF;
 IF s='approved' THEN
   UPDATE public.test_payment_orders SET status='expired' WHERE owner_user_id=o.owner_user_id AND id<>o.id AND status IN ('created','pending');
 END IF;
 UPDATE public.test_payment_orders SET status=s, mp_payment_id=coalesce(mp_payment_id,p_payment_id), approved_at=CASE WHEN s='approved' THEN now() ELSE approved_at END WHERE id=o.id;
 RETURN jsonb_build_object('status',s,'newly_approved',s='approved');
END $$;

CREATE OR REPLACE FUNCTION public.claim_test_email(p_order uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
DECLARE o public.test_payment_orders%ROWTYPE;
BEGIN
 SELECT * INTO o FROM public.test_payment_orders WHERE id=p_order FOR UPDATE;
 IF NOT FOUND OR o.status<>'approved' OR o.email_status='submitted' OR (o.email_status='sending' AND o.email_locked_until>now()) THEN RETURN jsonb_build_object('claimed',false); END IF;
 UPDATE public.test_payment_orders SET email_status='sending', email_locked_until=now()+interval '2 minutes' WHERE id=o.id;
 RETURN jsonb_build_object('claimed',true,'email',o.owner_email,'code',o.id);
END $$;

CREATE OR REPLACE FUNCTION public.finish_test_email(p_order uuid, p_ok boolean, p_provider_id text, p_error text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public','pg_temp' AS $$
 UPDATE public.test_payment_orders SET email_status=CASE WHEN p_ok THEN 'submitted' ELSE 'failed' END, email_provider_id=p_provider_id, email_error=left(p_error,300), email_locked_until=NULL WHERE id=p_order AND email_status='sending' $$;

REVOKE ALL ON FUNCTION public.reserve_test_order(uuid,text), public.apply_test_payment(uuid,text,text,numeric,text), public.claim_test_email(uuid), public.finish_test_email(uuid,boolean,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_test_order(uuid,text), public.apply_test_payment(uuid,text,text,numeric,text), public.claim_test_email(uuid), public.finish_test_email(uuid,boolean,text,text) TO service_role;