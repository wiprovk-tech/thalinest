# ThaliNest Node.js API

This is the server-side application layer for authenticated API routes and future third-party integrations. It is intentionally separate from the browser bundle.

## Run locally

1. Copy .env.example to .env.
2. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY on the server process.
3. Start the API with npm run server:dev. The script loads the local .env file using Node's built-in environment-file support.

The API listens on port 4000 by default.

## Routes

- GET /health — liveness and backend configuration status.
- GET /api/v1/me — validates the Supabase access token and returns a minimal authenticated identity.

Send the access token in the Authorization: Bearer header.

## Security boundaries

- The server uses the Supabase publishable key with the caller's access token. Database requests continue to respect Row Level Security.
- Do not use the Supabase service-role key for ordinary request handling.
- Keep Google OAuth client secrets, SMS credentials and all external provider keys in the Node host's secret manager.
- Request logs are JSON and include request IDs, routes, statuses and durations. Authorization headers, cookies, tokens, OTPs, passwords and request bodies are never logged.
- CORS is allowlist-based using CORS_ALLOWED_ORIGINS.
- The browser still uses Supabase Auth for OAuth and OTP UI. The API verifies Supabase sessions for server-side routes; it does not issue or store passwords.

## Deployment boundary

The API source is scaffolded but not hosted or deployed yet. Choose a Node hosting service, configure its secret store and HTTPS domain, then set the app's API base URL when routes are ready to be consumed by the frontend. Do not expose server-only environment variables with the VITE_ prefix.
