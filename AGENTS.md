# Project Architecture Rules

- Keep pre-launch contacts in `public.prelaunch_interessados`; the public form and protected admin view must share this source to preserve consent and campaign attribution.- Every edition-scoped record (inscritos, leads, prelaunch_*) carries `edition_id` → `public.event_editions`; admin queries filter by the IDs in `src/config/editions.ts` so II and III never mix.
