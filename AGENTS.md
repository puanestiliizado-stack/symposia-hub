# Project Architecture Rules

- Admin routes render only after a server-validated user and a successful boolean `has_role` response; share password changes between header and settings to prevent divergent account flows.
- Administrator management remains non-operational until live permissions, delegated authority, audit logging and last-admin protection are verified; never bootstrap an arbitrary owner or expose creation secrets.

- Keep pre-launch contacts in `public.prelaunch_interessados`; the public form and protected admin view must share this source to preserve consent and campaign attribution.- Every edition-scoped record (inscritos, leads, prelaunch_*) carries `edition_id` → `public.event_editions`; admin queries filter by the IDs in `src/config/editions.ts` so II and III never mix.
