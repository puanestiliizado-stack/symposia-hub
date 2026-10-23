# Project Architecture Rules

- Admin routes render only after a server-validated user and a successful boolean `has_role` response; share password changes between header and settings to prevent divergent account flows.
- Administrative invitations use the server-validated caller and current role on every operation; only explicit acceptance by the confirmed matching recipient grants a role through the service-only transactional command, with private audit, single-use hashed tokens and serialized last-admin protection. Never bootstrap an owner, expose creation secrets or bypass invitation acceptance; block only sending when provider readiness cannot be verified.

- Keep pre-launch contacts in `public.prelaunch_interessados`; the public form and protected admin view must share this source to preserve consent and campaign attribution.- Every edition-scoped record (inscritos, leads, prelaunch_*) carries `edition_id` → `public.event_editions`; admin queries filter by the IDs in `src/config/editions.ts` so II and III never mix.
