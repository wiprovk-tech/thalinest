# ThaliNest Architecture

## Frontend
React + TypeScript + Vite with a responsive mobile-first interface and PWA app shell. Capacitor packages the same application for Android.

Primary customer navigation:
- Home / discovery
- Plan
- Shop
- Saved

## Backend: direct Supabase

The app connects directly to Supabase through the Supabase JavaScript SDK and the public publishable key.

Supabase provides:
- PostgreSQL database and Data API
- Authentication and session management
- Storage for recipe and user images
- Postgres functions/RPCs for atomic database operations
- Row Level Security for user-owned data
- Edge Functions when secret-bearing external service calls or webhooks are needed

There is no separate Node.js/Express API server. Ordinary user-scoped data reads/writes and authentication should continue to use Supabase directly. Keep the publishable key in the client; never include service-role keys or provider secrets.

## Where code belongs

- Auth and sessions: Supabase Auth, called directly from the client.
- User profile, meal plans, pantry, saved recipes and grocery list data: Supabase Data API with RLS.
- Atomic operations: reviewed SQL functions/RPCs.
- Third-party APIs that need private credentials: Supabase Edge Functions with credentials stored as Function Secrets.
- Database schema changes: reviewed timestamped SQL migrations.

## Regional taxonomy
Food region, state / union territory, city and cuisine are separate dimensions. The first schema stores a primary region, state, city and cuisine on each recipe. A future recipe-to-cuisine many-to-many junction can be added if editorial needs require multiple classifications per recipe.

## Meal planning
A meal plan contains dated meal slots. A meal slot can contain multiple recipe components, supporting complete Indian meals such as rice + sambar + poriyal + curd.

## Grocery calculation
Ingredient arithmetic and unit conversion must be deterministic. Consolidate compatible units across selected recipe components, then subtract pantry inventory where the user has entered a known quantity. Never infer pantry quantities.

## Grocery providers
External grocery providers are not connected yet. When an official integration is approved, keep provider calls behind a Supabase Edge Function:
- Obtain official partner API documentation, sandbox/production credentials and explicit permission.
- Store provider credentials in Supabase Function Secrets, never in Vite variables.
- Validate the user's Supabase session and resource ownership in the function.
- Handle timeouts, rate limits, retries and safe structured logs.
- Treat product search/availability and cart-write permission as separate capabilities.

Do not scrape private endpoints or automate checkout without explicit provider authorisation.

## Security
- Enable RLS on every exposed table.
- Public users can read only active taxonomy and published recipe content.
- Authenticated users can read and modify only their own profile, plans, pantry, saved recipes and grocery lists.
- Never expose service-role keys in the frontend.
- Edge Functions must verify user identity, authorise the requested action and keep private credentials server-side.
