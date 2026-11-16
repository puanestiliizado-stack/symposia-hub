# Project Architecture Rules

- Confirmation delivery accepts only internal service credentials and registration IDs; admin requests use a role-validated proxy, database claims plus stable provider idempotency, and separate initial/payment flags to prevent omitted or duplicate emails.
- All Mercado Pago status changes share a service-only transactional synchronizer after server API ID/reference/currency/amount verification; stale events and unsuccessful attempts must not undo another approved payment, and simulation endpoints never approve production registrations.

- Admin routes render only after a server-validated user and a successful boolean `has_role` response; share password changes between header and settings to prevent divergent account flows.
- Administrative invitations use the server-validated caller and current role on every operation; only explicit acceptance by the confirmed matching recipient grants a role through the service-only transactional command, with private audit, single-use hashed tokens and serialized last-admin protection. Never bootstrap an owner or expose creation secrets. Auth invitations and existing-account Resend sends are independent; sending-only credentials are sufficient and actual provider acceptance confirms delivery submission, not domain-list read access.
- Invitation callbacks preserve the capability in the redirect query, remove it before telemetry loads, exclude acceptance pages from analytics and use no-referrer; wait for Auth session initialization before password setup or acceptance to avoid losing the native Auth hash.

- Keep pre-launch contacts in `public.prelaunch_interessados`; the public form and protected admin view must share this source to preserve consent and campaign attribution.- Every edition-scoped record (inscritos, leads, prelaunch_*) carries `edition_id` → `public.event_editions`; admin queries filter by the IDs in `src/config/editions.ts` so II and III never mix.
- The R$1 test purchase lives only in `test_payment_orders` with `TEST_R1:` references; the webhook branches on that prefix before the registration synchronizer so tests never touch inscritos, capacity, coupons or registration emails.
