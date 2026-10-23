REVOKE ALL ON public.admin_invitations,public.admin_invitation_audit,public.admin_invite_mutex FROM anon;
REVOKE INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON public.admin_invitations,public.admin_invitation_audit,public.admin_invite_mutex FROM authenticated;
REVOKE UPDATE,DELETE,TRUNCATE ON public.admin_invitation_audit FROM service_role;
REVOKE ALL ON FUNCTION public.admin_invite_command(uuid,text,jsonb),public.admin_invite_account_exists(text),public.admin_invite_account_pending(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.admin_invite_command(uuid,text,jsonb),public.admin_invite_account_exists(text),public.admin_invite_account_pending(text) TO service_role;