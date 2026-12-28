# ThaliNest backend and integration contract

This document is the change-control contract for the mobile app, Supabase backend, and future third-party services.

## 1. Runtime architecture

- Android is a Capacitor wrapper around the built React/Vite application. The same frontend can also run in a browser/PWA.
- Supabase is the system of record for user accounts, user food preferences, saved weekly plans, pantry stock, and generated grocery lists.
- The mobile/browser bundle is public code. It may contain the Supabase project URL and publishable key only.
- Supabase Auth identifies the signed-in user. Database ownership checks use `auth.uid()` and Row Level Security (RLS).
- The app must not contain Supabase secret/service-role keys, database passwords, provider credentials, or other privileged secrets.

## 2. Existing connected backend capabilities

| Capability | Current backend |
| --- | --- |
| Email/password sign-up, sign-in and sign-out | Supabase Auth |
| User region/state/cuisine and food preference | `public.user_profiles` plus taxonomy tables |
| Published recipe catalogue, steps and ingredients | `public.recipes`, `recipe_steps`, `recipe_ingredients`, `ingredients` |
| Weekly meal plan | `public.meal_plans`, `planned_meals`, `planned_meal_recipes` |
| Generated versus manually chosen meal | `planned_meal_recipes.selection_source` |
| Grocery calculation and persistence | `build_grocery_list_from_plan`, `grocery_lists`, `grocery_list_items` |
| Pantry stock and grocery deductions | `public.pantry_items` plus grocery RPC |
| Saved recipes | Signed-in users load/save through `public.saved_recipes` with per-user RLS; signed-out preview remains device-local |

All 16 current public tables have RLS enabled. User-owned rows are scoped to the authenticated user through owner policies, including joined ownership checks for planned meals and grocery items. The planner RPCs execute as `SECURITY INVOKER`, use an empty fixed search path, and are executable by `authenticated`, not `anon`.

## 3. Authentication and data-access rules

1. Create the frontend Supabase client with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Let Supabase Auth manage its user session. Never store a user's password in application storage.
3. Every new user-owned table must have RLS enabled before exposing it through the Data API.
4. Policies must scope reads and writes to `(select auth.uid()) = user_id`, or to an equivalent ownership join for child rows.
5. Update policies must have both `USING` and `WITH CHECK` ownership conditions.
6. Never use user-editable `user_metadata` for authorization. Use server-controlled role claims or a protected membership table when roles are introduced.
7. Never solve a permission issue by casually switching an RPC to `SECURITY DEFINER`. Prefer `SECURITY INVOKER`.

## 4. Database change and release process

For every database change:

1. Inspect the current schema, RLS policies, constraints, indexes, functions and migration history.
2. Add a timestamped SQL migration under `supabase/migrations/`.
3. Apply the migration to the intended Supabase project and verify that the migration is recorded.
4. Regenerate `src/lib/database.types.ts` from the live project schema and commit the generated types with the code.
5. Update frontend/RPC callers and any server functions that rely on changed columns or signatures.
6. Run focused SQL tests as an authenticated user, plus anonymous-access and cross-user isolation checks where relevant. Use transactions and roll back test fixtures.
7. Run Supabase security/performance/health advisors and CI type-check/build.
8. Do not merge or deploy to production until the migration and client changes have been reviewed together.

GitHub Actions currently validates TypeScript and the web build and builds a debug Android APK. It does not automatically apply Supabase migrations. Database changes must be explicitly deployed and verified through the controlled migration process.

## 5. External endpoint and provider integration contract

**Live grocery provider APIs are not connected yet.** No provider API credentials or confirmed partner permissions are configured.

When an official integration is approved:

- Obtain official partner API documentation, production/sandbox credentials, allowed-use terms, rate limits, data-retention rules, and explicit permission for any cart-write operation.
- Implement each provider behind a Supabase Edge Function. The mobile app invokes the Edge Function through the Supabase client; never put private provider credentials in the app or call a private provider endpoint directly.
- Keep provider keys in Supabase Edge Function secrets. Never use `VITE_` variables for third-party secrets and never commit credentials.
- Require a valid user session for user-specific requests (`verify_jwt = true` by default), then verify that the user is allowed to access the requested household/list before calling the provider.
- Validate input, apply timeouts and bounded retries, handle rate limits, and log request IDs/status without logging credentials, tokens, or unnecessary personal data.
- Normalise provider-specific product/availability/price responses into an internal response shape. Include source and last-checked timestamp so stale data is not displayed as live.
- Keep cart handoff disabled until the provider explicitly authorises it. Never scrape private endpoints or automate checkout.

The first safe integration milestone is a read-only product search/availability adapter in a sandbox environment. Cart writes and checkout handoff are a separate approval and testing milestone.

## 6. Current deployment boundary

- Supabase project is active and healthy.
- Current public schema has 16 tables, all with RLS enabled.
- Warning-level security/performance/health checks currently report no issues.
- No Supabase Edge Functions are currently deployed.
- No live grocery-provider endpoints, provider secrets, live stock/price feeds, or cart-write permissions are configured.
- The Android artifact is a debug APK for device validation, not a Play Store production release.
