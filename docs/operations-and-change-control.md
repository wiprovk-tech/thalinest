# ThaliNest backend operations and change control

## Current architecture

- React + Capacitor is the user interface.
- The app connects directly to the Supabase project using the Supabase JavaScript SDK and a public publishable key.
- Supabase Auth manages email/password, Google OAuth and mobile SMS OTP identities and sessions.
- Supabase PostgreSQL is the application database. The current public schema has 18 tables, all with Row Level Security (RLS) enabled.
- Supabase RPCs handle database operations that need to be performed atomically, such as saving a weekly meal plan and calculating a grocery list.
- There is no separate Node.js/Express application server. Do not introduce one for ordinary database access or authentication.
- Never place a service-role key, database password, OAuth client secret, SMS credential or third-party API key in the mobile/browser bundle or a `VITE_*` variable.

## Where code should run

| Work | Correct place |
|---|---|
| Sign-in, session refresh, user identity | Supabase Auth via the app SDK |
| Ordinary user-owned reads and writes | Supabase Data API with RLS |
| Atomic database operations | Reviewed Postgres functions/RPCs, with RLS-aware permissions |
| Schema, indexes, policies and triggers | Timestamped SQL migrations |
| Secret-bearing external API calls and webhooks | Supabase Edge Functions |
| Image and file storage | Supabase Storage with storage policies |
| Auth/database/storage diagnostics | Supabase Dashboard logs and audit logs |

Keep direct app-to-Supabase access for user-scoped data. If an external service needs a private credential, the app calls a Supabase Edge Function; that function validates the user, checks ownership/permissions, reads credentials from Supabase Function Secrets and calls the provider. Do not put provider credentials in frontend code.

No Supabase Edge Functions or external grocery-provider integrations have been deployed yet. Add an Edge Function only when a real integration requirement exists; do not create a server layer pre-emptively.

## Migration policy

1. Every schema, policy, trigger, index or database-function change must be committed as a new timestamped SQL file under `supabase/migrations/`.
2. Never edit a migration that has already been applied to a shared/hosted database. Add a new forward migration instead.
3. Open a pull request and review SQL for data loss, RLS changes, grants, indexes, locking and backfill cost.
4. The migration-ledger workflow checks timestamp format, duplicate versions and empty files on PRs.
5. Production migration deployment is manual, only from `main`, through the protected GitHub environment named `production`. It lists remote migration history, applies pending migration files using the Supabase CLI and lists the history again.
6. Configure required reviewers for the production environment in GitHub Settings → Environments. Add these environment secrets: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` and `SUPABASE_PROJECT_REF`. Do not commit them.
7. Keep migrations additive and backward-compatible where possible. For a failed or incorrect production change, create a corrective migration; do not assume a down migration can safely restore user data.

The live Supabase project has 12 migrations recorded. No new production migration was applied while adding this change-control workflow.

## Environment separation

There is currently one connected Supabase project. A separate staging database has not been provisioned. Before production releases, create and configure a staging Supabase project or branch, deploy and test migrations there first, and then promote the same reviewed migration files to production. Supabase staging/branching can add usage charges; review the cost before creating one.

The production migration workflow is deliberately manual and protected. It does not apply migrations automatically on every push. Do not enable it until the GitHub production environment reviewers and secrets are configured.

## Authentication and sign-in troubleshooting

Supabase Auth logs are available in the Supabase Dashboard → Logs → Auth. The live project log checked on 2026-12-28 recorded a Google authorization request rejected with HTTP 400 and error `provider is not enabled`. Google must be enabled and configured in Supabase Auth before that sign-in option is enabled in an app build.

An email sign-up request was also rejected with `email_address_invalid`; review the exact address submitted and the Auth email settings. At the time of the database check, no Auth users had been created.

The frontend provider flags fail closed:
- `VITE_GOOGLE_OAUTH_ENABLED=true` only after Google OAuth client credentials, Supabase provider configuration and redirect allowlisting are complete.
- `VITE_PHONE_OTP_ENABLED=true` only after phone auth and an SMS provider have been configured and tested.

The app has request timeouts and visible errors so failed auth requests do not leave a permanent spinner. OAuth and OTP failures should be diagnosed from the Supabase Auth logs using request path, HTTP status and error code. Correct the provider configuration in Supabase rather than adding an app-server proxy.

## Logs and incident diagnosis

- Supabase exposes Auth, PostgREST, PostgreSQL, Storage and related platform logs. Use the timestamp, endpoint, HTTP status, error code and request ID to diagnose incidents.
- Supabase Auth audit logs provide the identity event history; avoid duplicating passwords, tokens or OTP values in app-level tables.
- Do not log access/refresh tokens, passwords, OTP codes, OAuth secrets, payment data or unnecessary personal profile fields.
- A central error tracker (for example Sentry), an operator dashboard and an application-level audit trail for administrative changes are not configured yet. Add these only when the operational need is clear, keeping user secrets out of events.

## Release checklist

- [ ] PR checks pass, including TypeScript and production build.
- [ ] SQL migrations have been reviewed and the migration-ledger check passes.
- [ ] A staging database has received the migration and passed smoke tests.
- [ ] Backup/restore point is confirmed for high-risk production changes.
- [ ] Production GitHub environment approval is enabled.
- [ ] Provider credentials exist only in Supabase Auth settings or Supabase Function Secrets.
- [ ] Auth provider callbacks and phone OTP delivery have passed end-to-end tests.
- [ ] Any new Edge Function has auth verification, ownership checks, input validation, timeouts, safe logging and a successful deployment smoke test.
