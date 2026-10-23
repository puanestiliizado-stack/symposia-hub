CREATE TABLE public.admin_invite_mutex (id boolean PRIMARY KEY DEFAULT true, CONSTRAINT singleton CHECK (id));
GRANT ALL ON public.admin_invite_mutex TO service_role;
ALTER TABLE public.admin_invite_mutex ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.admin_invitations (
 id uuid PRIMARY KEY, email text NOT NULL, token_hash text NOT NULL, invited_by uuid NOT NULL,
 status text NOT NULL DEFAULT 'sending' CHECK(status IN ('sending','pending','failed','cancelled','accepted')),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '7 days', created_at timestamptz NOT NULL DEFAULT now(),
 last_attempt_at timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 1,
 new_account boolean NOT NULL DEFAULT false, provider_id text, accepted_by uuid, accepted_at timestamptz,
 CONSTRAINT normalized_invitation_email CHECK(email=lower(btrim(email))), CONSTRAINT sha256_invitation CHECK(token_hash ~ '^[a-f0-9]{64}$')
);
GRANT SELECT ON public.admin_invitations TO authenticated;
GRANT ALL ON public.admin_invitations TO service_role;
ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read invitations" ON public.admin_invitations FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE UNIQUE INDEX admin_invitation_active_email ON public.admin_invitations(email) WHERE status IN ('sending','pending');
CREATE TABLE public.admin_invitation_audit (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invitation_id uuid, actor_id uuid NOT NULL,
 action text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), details jsonb NOT NULL DEFAULT '{}'
);
GRANT SELECT ON public.admin_invitation_audit TO authenticated;
GRANT SELECT ON public.admin_invitation_audit TO service_role;
ALTER TABLE public.admin_invitation_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read invitation audit" ON public.admin_invitation_audit FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
REVOKE INSERT,UPDATE,DELETE ON public.user_roles FROM anon,authenticated;
REVOKE SELECT ON public.user_roles FROM anon;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
CREATE OR REPLACE FUNCTION public.prevent_self_admin_escalation() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NEW.role='admin' AND NEW.user_id=auth.uid() AND current_setting('app.admin_invitation_accept',true) IS DISTINCT FROM 'yes' THEN RAISE EXCEPTION 'Users cannot grant admin role to themselves'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.guard_admin_role_changes() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 INSERT INTO public.admin_invite_mutex(id) VALUES(true) ON CONFLICT DO NOTHING;
 PERFORM id FROM public.admin_invite_mutex WHERE id=true FOR UPDATE;
 IF TG_OP='INSERT' AND NEW.role='admin' OR TG_OP='UPDATE' AND NEW.role='admin' AND (OLD.role<>'admin' OR OLD.user_id<>NEW.user_id) THEN
   IF current_setting('app.admin_invitation_accept',true) IS DISTINCT FROM 'yes' THEN
     RAISE EXCEPTION 'Administrator access requires accepted invitation' USING ERRCODE='42501';
   END IF;
 END IF;
 IF TG_OP IN ('DELETE','UPDATE') AND OLD.role='admin' THEN
   IF TG_OP='DELETE' OR NEW.role<>'admin' OR NEW.user_id<>OLD.user_id THEN
     IF (SELECT count(*) FROM public.user_roles WHERE role='admin')<=1 THEN
       RAISE EXCEPTION 'Cannot remove the last administrator' USING ERRCODE='42501';
     END IF;
     INSERT INTO public.admin_invitation_audit(actor_id,action,details) VALUES(coalesce(auth.uid(),OLD.user_id),'role_removed',jsonb_build_object('user_id',OLD.user_id,'context',current_user));
   END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_admin_role_changes() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER guard_admin_role_changes BEFORE INSERT OR UPDATE OR DELETE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.guard_admin_role_changes();
CREATE OR REPLACE FUNCTION public.admin_invite_command(p_actor uuid,p_action text,p_data jsonb DEFAULT '{}') RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE v public.admin_invitations%ROWTYPE; u auth.users%ROWTYPE; e text;
BEGIN
 INSERT INTO public.admin_invite_mutex(id) VALUES(true) ON CONFLICT DO NOTHING;
 PERFORM id FROM public.admin_invite_mutex WHERE id=true FOR UPDATE;
 SELECT * INTO u FROM auth.users WHERE id=p_actor;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invalid session' USING ERRCODE='42501'; END IF;
 IF p_action NOT IN ('inspect','accept') AND NOT public.has_role(p_actor,'admin') THEN RAISE EXCEPTION 'Admin required' USING ERRCODE='42501'; END IF;
 IF p_action='list' THEN
   RETURN jsonb_build_object('admins',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',r.user_id,'email',a.email)),'[]') FROM public.user_roles r JOIN auth.users a ON a.id=r.user_id WHERE r.role='admin'),
   'invitations',(SELECT coalesce(jsonb_agg(jsonb_build_object('id',i.id,'email',i.email,'status',CASE WHEN i.status IN ('pending','sending','failed') AND i.expires_at<=now() THEN 'expired' ELSE i.status END,'expires_at',i.expires_at,'created_at',i.created_at,'invited_by',i.invited_by,'attempts',i.attempts) ORDER BY i.created_at DESC),'[]') FROM public.admin_invitations i));
 END IF;
 IF p_action='prepare' THEN
   e:=lower(btrim(p_data->>'email'));
   IF e IS NULL OR length(e)>254 OR e !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN RAISE EXCEPTION 'Invalid email'; END IF;
   IF EXISTS(SELECT 1 FROM public.user_roles r JOIN auth.users a ON a.id=r.user_id WHERE r.role='admin' AND lower(a.email)=e) THEN RAISE EXCEPTION 'This account is already an administrator'; END IF;
   SELECT * INTO v FROM public.admin_invitations WHERE id=(p_data->>'id')::uuid;
   IF FOUND THEN RETURN jsonb_build_object('idempotent',true,'status',v.status); END IF;
   UPDATE public.admin_invitations SET status='cancelled' WHERE email=e AND status IN ('sending','pending') AND expires_at<=now();
   IF EXISTS(SELECT 1 FROM public.admin_invitations WHERE email=e AND status IN ('sending','pending')) THEN RAISE EXCEPTION 'A pending invitation already exists'; END IF;
   INSERT INTO public.admin_invitations(id,email,token_hash,invited_by) VALUES((p_data->>'id')::uuid,e,p_data->>'hash',p_actor) RETURNING * INTO v;
 ELSIF p_action='resend' THEN
   SELECT * INTO v FROM public.admin_invitations WHERE id=(p_data->>'id')::uuid FOR UPDATE;
   IF NOT FOUND OR v.status NOT IN ('pending','failed') OR v.expires_at<=now() THEN RAISE EXCEPTION 'Invitation cannot be resent'; END IF;
   IF v.attempts>=5 OR v.last_attempt_at>now()-interval '60 seconds' THEN RAISE EXCEPTION 'Wait at least one minute; maximum five attempts per invitation'; END IF;
   UPDATE public.admin_invitations SET token_hash=p_data->>'hash',status='sending',attempts=attempts+1,last_attempt_at=now(),invited_by=p_actor WHERE id=v.id RETURNING * INTO v;
 ELSIF p_action IN ('delivered','failed','cancel') THEN
   SELECT * INTO v FROM public.admin_invitations WHERE id=(p_data->>'id')::uuid FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Invitation not found'; END IF;
   IF p_action='cancel' THEN
     IF v.status='cancelled' THEN RETURN jsonb_build_object('status','cancelled'); END IF;
     IF v.status NOT IN ('sending','pending','failed') THEN RAISE EXCEPTION 'Invitation cannot be cancelled'; END IF;
     UPDATE public.admin_invitations SET status='cancelled' WHERE id=v.id;
   ELSE
     IF v.status<>'sending' OR v.token_hash IS DISTINCT FROM p_data->>'hash' THEN RAISE EXCEPTION 'Invitation changed; refresh the list'; END IF;
     UPDATE public.admin_invitations SET status=CASE WHEN p_action='delivered' THEN 'pending' ELSE 'failed' END,
       provider_id=CASE WHEN p_action='delivered' THEN p_data->>'provider_id' ELSE NULL END,
       new_account=coalesce((p_data->>'new_account')::boolean,new_account) WHERE id=v.id;
   END IF;
 ELSIF p_action IN ('inspect','accept') THEN
   SELECT * INTO v FROM public.admin_invitations WHERE token_hash=p_data->>'hash' FOR UPDATE;
   IF NOT FOUND OR v.status<>'pending' OR v.expires_at<=now() THEN RAISE EXCEPTION 'Invitation invalid, expired or already used' USING ERRCODE='42501'; END IF;
   IF u.email_confirmed_at IS NULL OR lower(btrim(u.email)) IS DISTINCT FROM v.email THEN RAISE EXCEPTION 'Sign in with the confirmed invited email' USING ERRCODE='42501'; END IF;
   IF NOT public.has_role(v.invited_by,'admin') THEN RAISE EXCEPTION 'Inviter is no longer authorized' USING ERRCODE='42501'; END IF;
   IF p_action='inspect' THEN RETURN jsonb_build_object('email',v.email,'new_account',v.new_account,'expires_at',v.expires_at); END IF;
   IF v.new_account AND coalesce(u.encrypted_password,'')='' THEN RAISE EXCEPTION 'Set your own password before accepting'; END IF;
   PERFORM set_config('app.admin_invitation_accept','yes',true);
   INSERT INTO public.user_roles(user_id,role) VALUES(p_actor,'admin') ON CONFLICT(user_id,role) DO NOTHING;
   PERFORM set_config('app.admin_invitation_accept','no',true);
   UPDATE public.admin_invitations SET status='accepted',accepted_by=p_actor,accepted_at=now() WHERE id=v.id;
 ELSE RAISE EXCEPTION 'Invalid operation'; END IF;
 INSERT INTO public.admin_invitation_audit(invitation_id,actor_id,action) VALUES(v.id,p_actor,p_action);
 RETURN jsonb_build_object('id',v.id,'email',v.email,'status',CASE WHEN p_action IN ('prepare','resend') THEN 'sending' ELSE p_action END,'new_account',v.new_account);
END $$;
REVOKE ALL ON FUNCTION public.admin_invite_command(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.admin_invite_command(uuid,text,jsonb) TO service_role;