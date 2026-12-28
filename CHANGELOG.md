# Changelog

## 2026-12-28 — Foundation
- Initialized the empty GitHub repository with product README.
- Created `feature/thalinest-foundation` for implementation.
- Added pinned React, TypeScript, Vite and Supabase JS project setup.
- Added ThaliNest red identity using `#E23744`.
- Added responsive discovery, recipe details, weekly planner, saved recipes and grocery comparison UI.
- Added compact preference sheet and browser persistence for preferences and saved recipes.
- Added PWA manifest, icon and basic app-shell service worker.
- Added optional Supabase public-client configuration.
- Added initial database migration for regional taxonomy, recipes, planning, pantry and grocery lists with RLS.
- Grocery data remains demo-only; provider APIs and native cart writes are not connected.

## 2026-12-28 — CI verification
- Added GitHub Actions validation for dependency installation, TypeScript checks, and Vite production build.
- Corrected the initial workflow configuration to work before a lockfile is committed.
- Verified the foundation branch with a successful GitHub Actions run.

## 2026-12-28 — Authentication and dynamic discovery
- Added email/password Supabase sign-up, sign-in and sign-out UI.
- Added account-backed load/save for the user's region, state, cuisine and food-type preferences.
- Added live region/state/cuisine selector data sourced from the Supabase taxonomy, including cascading state and cuisine choices.
- Added recipe search across dish names, ingredients, states and cuisines.
- Verified dependency installation, TypeScript type-check and production build in GitHub Actions run 52247030822.

## 2026-12-28 — Persistent meal planner and grocery calculator
- Added a seven-day planner with week navigation, meal-slot recipe selectors and household servings.
- Added Supabase RPCs to save/load authenticated weekly plans and to build grocery lists from selected recipes.
- Added recipe ingredient amounts and steps for six starter recipes.
- Consolidated ingredient quantities and scaled by recipe servings; pantry quantities are deducted when ingredient and unit match.
- Added persistent purchased-item status and idempotent grocery-list recalculation.
- Added local preview fallbacks for weekly plans and shopping lists when signed out.
- Replaced mock provider price cards with a transparent note that live provider inventory and prices are not connected.
- Applied the planner/catalog migrations to Supabase and verified all 16 public tables still have RLS enabled.
- Passed transaction-scoped authenticated smoke test: 2 meal slots, 12 grocery ingredients, 100 g pantry rice deducted from 220 g planned rice, and purchased status preserved after recalculation. Test transaction rolled back.
- GitHub Actions run 52249183621 passed dependency installation, TypeScript type-check and production build.

## 2026-12-28 — Pantry stock editor
- Added a pantry stock editor to the grocery basket.
- Signed-in users add, increase and remove ingredient quantities in their Supabase pantry.
- Preview users keep a device-local pantry.
- Added a unique index so the same user cannot create duplicate stock rows for one ingredient/unit.
- Local grocery calculation now deducts matching pantry stock as well.
- Database-backed recalculation continues to deduct pantry amounts on the server.

## 2026-12-28 — Meal planner and sign-in experience
- Replaced compact meal-slot dropdowns with photo-led breakfast, lunch and dinner cards.
- Added a searchable dish gallery so each planned meal can be changed or cleared; regional and dietary matches appear first while all matching-slot recipes remain available.
- Applied a consistent, larger, accessible dropdown treatment to food preferences, pantry and Explore filters without changing the approved type system.
- Added Google OAuth and phone-number SMS OTP flows to Supabase Auth; retained email/password sign-in and sign-up.
- Documented the external Google OAuth, SMS provider, redirect URL and India DLT setup required before enabling these providers in production.

## 2026-12-28 — Planner, authentication resilience and backend governance
- Reworked the Plan tab into a focused daily menu: seven-day selector, weekly progress, household servings and large meal rows with image-led dish selection.
- Fixed the app header to reserve its safe-area-aware height, so scrolling content no longer collides with the fixed top bar.
- Added auth provider feature flags that fail closed until Supabase Google OAuth and phone/SMS providers are actually configured.
- Added auth request timeouts, clearer user-facing errors and handling for OAuth callback errors.
- Added a Node.js API scaffold with health and authenticated identity routes, JWT verification through Supabase Auth, CORS allowlisting and structured request logs.
- Added migration-ledger PR checks and a manual, protected, main-branch-only database deployment workflow. Documented the required production environment secrets and review process.
- Added operations documentation for environments, migrations, authentication diagnostics, logs, secrets and release checks.

## 2026-12-28 — Keep the backend on Supabase
- Removed the temporary Node.js API scaffold and its scripts/tests from the feature branch.
- Kept the direct Supabase architecture: client-side Supabase Auth and RLS-scoped Data API access, with SQL RPCs for atomic operations.
- Documented Supabase Edge Functions as the place for future external calls that require private provider credentials.
- Kept migration review, migration-ledger checks and the manual protected production deployment workflow.
