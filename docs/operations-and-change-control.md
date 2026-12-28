# ThaliNest backend operations and change control

## Current architecture

- React / Capacitor is the user interface.
- Supabase Auth is the identity provider. The browser/mobile client starts Google, phone OTP and email flows; the application must never store user passwords itself.
- Supabase PostgreSQL is the application database. All 18 public tables currently have RLS enabled.
- A Node.js API scaffold now lives in server/. It exposes GET /health and GET /api/v1/me, validates Supabase access tokens and emits structured JSON request logs.
- The Node.js API is source-controlled but is not deployed or connected to a hosting service yet. External grocery, SMS and other provider API routes are not implemented.
- The existing UI still performs its current Supabase data reads and writes directly using the publishable key and RLS. Move sensitive business rules and third-party calls behind the Node API incrementally; do not expose provider secrets in VITE_ variables.

## Migration policy

1. Every schema or database-function change must be committed as a new timestamped SQL file under supabase/migrations/.
2. Do not edit an already-applied migration. Add a new forward migration instead.
3. Open a pull request and review SQL for data loss, RLS changes, grants, indexes, locking and backfill cost.
4. The migration-ledger workflow checks timestamp format, duplicate versions and empty files on PRs.
5. Production migration deployment is manual, only from main, through the protected GitHub environment named production. It runs supabase migration list, applies pending files with supabase db push --yes --remote, then lists the history again.
6. Configure required reviewers for the production environment in GitHub Settings → Environments. Add these environment secrets: SUPABASE_ACCESS_TOKEN, SUPABASE_DB_PASSWORD and SUPABASE_PROJECT_REF. Do not add them to repository files or VITE_ variables.
7. Keep additive, backward-compatible migrations where possible. For a failed or incorrect production change, create a corrective migration; don't assume a down migration can safely restore user data.

The existing live Supabase project already has 12 migrations recorded. The new workflow does not run automatically and no new production migration was applied while adding this control system.

## Environment separation

There is currently one Supabase project, which is the live connected project. A separate staging database has not been provisioned. Before production use, create and configure a staging Supabase project or branch, and deploy/test migrations there first. Supabase staging or branching can add usage charges; do not create it without reviewing the displayed cost.

The production deployment workflow is deliberately manual and protected. It is not a substitute for staging tests. Do not enable the production workflow until the GitHub production environment reviewers and secrets are configured.

## Authentication and sign-in troubleshooting

Supabase Auth logs are available in the Supabase Dashboard → Logs → Auth. The live project log checked on 2026-12-28 recorded a Google authorization request rejected with HTTP 400 and error `provider is not enabled`. This means the Google provider must be enabled and configured in Supabase Auth before the button can be enabled in the frontend build.

An email sign-up request was also rejected with `email_address_invalid`; review the exact submitted address and the email provider settings. A successful auth request has not yet been confirmed for this project.

The frontend provider flags fail closed:
- VITE_GOOGLE_OAUTH_ENABLED=true only after Google OAuth credentials, Supabase provider configuration and redirect allowlisting are complete.
- VITE_PHONE_OTP_ENABLED=true only after phone auth and an SMS provider have been configured and tested.

The app uses a 20-second request timeout for auth operations that should complete in-app and shows a visible error instead of spinning indefinitely. OAuth navigation leaves the app for the provider's secure sign-in page; a provider-side configuration error must still be fixed at the Supabase Auth layer.

## Logs and incident diagnosis

- Supabase retains platform logs for Auth, PostgREST, PostgreSQL, Storage and related services. Use the request ID, endpoint path, HTTP status and error code to correlate incidents.
- The Node API writes one structured JSON log entry per request with request ID, route, method, status and duration. Tokens, cookies, passwords, OTPs and request bodies are not logged.
- Once the API is hosted, send stdout/stderr to the host's log service and configure alerts for 5xx spikes and auth failures.
- A central error tracker (for example Sentry), an operator dashboard and application-level audit history for administrative changes are not configured yet. Add them before public launch.
- Never write access tokens, refresh tokens, OAuth secrets, SMS codes, payment details or sensitive user profile fields to application logs.

## Release checklist

- [ ] PR checks pass, including TypeScript and production build.
- [ ] SQL migrations have been reviewed and migration-ledger check passes.
- [ ] A staging database has received the migration and passed smoke tests.
- [ ] Backup / restore point is confirmed for high-risk production changes.
- [ ] Production GitHub environment approval is enabled.
- [ ] Provider secrets exist only in server-side secret stores.
- [ ] Auth provider callbacks and phone OTP delivery have passed end-to-end tests.
- [ ] Node API health, auth validation, CORS and structured logging have passed deployment smoke tests.
