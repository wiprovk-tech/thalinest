# ThaliNest Implementation Status

Last inspected: 2026-12-28

## Connected project targets

- GitHub repository: https://github.com/wiprovk-tech/thalinest
- Default branch: `main`
- Implementation branch: `feature/thalinest-foundation`
- Draft review: https://github.com/wiprovk-tech/thalinest/pull/1
- Supabase project ref: `xswntgjcbcnyrrhxlatg`
- Supabase project URL: `https://xswntgjcbcnyrrhxlatg.supabase.co`
- Supabase region: `eu-west-1`
- Supabase project status: Active / healthy

## Product decisions

- Brand: ThaliNest
- Tagline: Your kitchen, in sync.
- Primary brand red: `#E23744`
- Product: Indian regional food discovery, household meal planning, cooking coordination, pantry management and grocery comparison.
- Payments and delivery remain with external grocery providers.
- External cart writes require provider-authorised integrations.
- Discovery shows personalised dishes immediately; detailed filters live in a compact preferences sheet.
- Initial release target: mobile-first PWA.

## Implemented on `feature/thalinest-foundation`

- React + TypeScript + Vite responsive customer application and PWA shell.
- Home, regional discovery, recipe cards/details, search and saved-recipes screens.
- Supabase email/password sign-up, sign-in and sign-out UI.
- Signed-in users load and save region/state/cuisine and food-type preferences in their Supabase profile.
- Region/state/cuisine selector options load from the Supabase taxonomy.
- Weekly planner with previous/next week navigation, breakfast/lunch/dinner selectors, household servings, and Save Week.
- Signed-in weekly plans load from and save to Supabase across sessions/devices.
- Preview mode retains a device-local weekly plan when the user is not signed in.
- Recipe details and database loader include recipe ingredients and cooking steps.
- Grocery calculator combines measured recipe ingredients across the selected week's meals and scales quantities by servings.
- Signed-in grocery lists are generated and saved in Supabase; pantry quantities are subtracted when ingredient and normalised unit match.
- Purchased checkboxes sync to saved grocery list items and remain checked after recalculation.
- Preview mode calculates and stores a local grocery list and device-local pantry stock.
- Grocery basket includes a pantry stock editor to add, increase and remove ingredient quantities; signed-in stock is stored in Supabase and preview stock stays on the device.
- Grocery UI no longer shows invented provider prices or availability; live grocery integrations are not connected.
- Starter catalogue: 6 recipes, 29 ingredients, 37 recipe/ingredient quantities, and 24 cooking steps. Starter measurements are explicitly estimates pending editorial validation.
- Supabase client uses the publishable key only; generated database types include the new RPC signatures.
- Architecture, development guide, changelog and implementation status documentation.
- GitHub Actions CI: dependency install, TypeScript type-check and Vite production build.

## Supabase database status — verified

Applied migrations:

1. `20261228071101_initial_thalinest_schema`
2. `20261228071131_index_foreign_keys`
3. `20261228072811_seed_thalinest_planner_catalog`
4. `20261228073008_planner_grocery_functions`
5. `20261228073338_fix_planner_grocery_special_expressions`
6. `20261228074034_pantry_item_uniqueness`

Verified public schema:
- 16 tables with RLS enabled on all 16.
- 6 food regions.
- 36 states and union territories.
- 17 cities.
- 15 cuisine records.
- 6 published starter recipes.
- 29 ingredients, 37 recipe/ingredient quantity rows, and 24 cooking steps.

Planner/database functions:
- `save_weekly_meal_plan` saves the authenticated user's seven-day plan and meal-slot recipe assignments.
- `build_grocery_list_from_plan` consolidates measured recipe requirements, scales servings, deducts matching pantry quantities, and upserts the user's grocery list.
- Both functions are `SECURITY INVOKER`, use an empty fixed search path, and execute only for authenticated users. Existing RLS owner policies remain in effect.

Security advisor: no findings at the latest check.

Performance advisor: reports unused-index informational notices on this new database because it has not had meaningful production traffic; there are no unindexed foreign-key warnings.

No Edge Functions have been deployed yet.

## Verification

- Latest successful GitHub Actions run: https://github.com/wiprovk-tech/thalinest/actions/runs/52249183621
- It passed dependency installation, `npm run typecheck`, and `npm run build`.
- A transaction-scoped Supabase smoke test ran as a temporary authenticated user and was rolled back afterwards. It saved two meal slots and generated 12 consolidated grocery items.
- The same smoke test verified pantry subtraction (220 g of planned rice less 100 g in pantry = 120 g to buy) and that a purchased checkbox remains checked after grocery-list recalculation.
- Both database functions were also checked to reject unauthenticated callers.
- The temporary test user and all test rows were rolled back; no test account or test data was retained.

## Remaining work

- Review and correct the six starter recipes' quantities, authenticity, steps and source attribution with an editor / recipe reviewer before production reliance.
- Add pantry expiry-date alerts, storage locations and bulk inventory tools.
- Persist saved recipes to user accounts (they currently remain device-local).
- Add household invitations, family preferences, home-cook roles and a cook-facing menu view.
- Expand the recipe catalogue with verified regional content and licensed imagery.
- Add unit coverage and browser-level end-to-end tests using a dedicated test environment.
- Add grocery provider credentials and verify commercial usage permissions before displaying live prices/stock.
- Obtain Blinkit / Zepto / BigBasket native cart-write permissions before enabling direct cart handoff.
- Build admin dashboard.
- Deploy a preview, run mobile QA, configure production environment variables and register the final domain.

## Environment and secrets

Copy `.env.example` to `.env` for local development.

Only the Supabase URL and publishable key belong in browser-exposed environment variables. Never commit a Supabase service-role key, database password, OpenAI secret, or grocery provider secret. Privileged provider and AI credentials belong in server-side Supabase Edge Function secrets.

## Important verification boundary

The signed-in planner and grocery-list flows are connected to the live Supabase database, and a transaction-scoped authenticated smoke test passed. The recipe quantities remain editorial starter estimates, the pantry management UI is not yet built, and the app has not been deployed as a public production service. Live grocery prices, stock, orders and external cart operations are not connected.
