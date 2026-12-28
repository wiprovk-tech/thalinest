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
- Discovery starts from an approximate broad food region inferred from device location, then allows a manual region change or All India. No state-selection form is required.
- Initial release target: mobile-first PWA plus a Capacitor Android debug wrapper for on-device validation.

## Implemented on `feature/thalinest-foundation`

- React + TypeScript + Vite responsive customer application and PWA shell.
- Home, a dedicated India-wide Explore food atlas, recipe cards/details, search and saved-recipes screens.
- Food atlas now browses 170 regional home-food references across all 28 states and 8 Union Territories (36 state/UT records), all 6 broad food regions, and 15 controlled categories.
- Categories include everyday meals, breakfast/tiffin, rice/millet, breads, dals/legumes, vegetable curries, fish/meat/eggs, snacks, sweets/festival foods, accompaniments, fermented foods, soups/stews, cooling drinks, salads/raw sides and pickles/preserves.
- Explore supports search by dish/local name/ingredients/state/region, broad region filtering, meal-slot filtering, food-type filtering and category chips. There is no state-selection form. Details show local name, home context, common building blocks, cooking style and sources.
- 7 regional dish records currently have dish-matched Wikimedia Commons photography with author credits, licence labels and linked source pages; all other dishes show an explicit designed photo placeholder.
- The food atlas uses a readable Manrope + DM Serif Display type system, larger card typography, spacious photo-led layouts and warm editorial colours. Existing app typography and navigation were also raised to a more readable mobile-first scale.
- Regional dish references live in separate `regional_dishes` and `dish_categories` tables. They are intentionally not used by the grocery calculator until independently converted into measured, reviewed recipes with quantities and steps.
- All 170 initial regional entries are marked `needs_local_review`; they are representative food traditions, not a ranking or statistically verified list of India's favourite home-cooked dishes. Research methodology and image attributions are documented in [docs/food-atlas-curation.md](./docs/food-atlas-curation.md).
- Supabase Google OAuth sign-in, phone-number SMS OTP sign-in/verification, and existing email/password sign-in/sign-up UI. Google OAuth credentials and SMS delivery provider still require configuration in Supabase Auth; see [docs/auth-provider-setup.md](./docs/auth-provider-setup.md).
- Signed-in users load and save broad food-region, cuisine and food-type preferences in their Supabase profile. State is not required.
- Broad food-region/cuisine selector options load from the Supabase taxonomy; the user can choose All India or change region. Preference, pantry and Explore dropdown controls use a consistent custom visual treatment.
- Weekly planner with previous/next week navigation, photo-led breakfast/lunch/dinner cards, a searchable dish gallery for changing/clearing each slot, household servings, and Save Week.
- The planner pre-fills daily region-based suggestions using deterministic pseudo-random selection keyed to the date and preference; reopening on the same day stays stable, while a new day can rotate suggested meals.
- Every suggested assignment is marked `daily_suggestion`; manual user changes are marked `manual` and retained when daily suggestions refresh. The user can choose any other published recipe or explicitly reshuffle suggestions.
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
- Supabase client uses the publishable key only; user-scoped application data and Auth connect directly to Supabase with RLS. No separate Node.js/Express server is used. Generate database types after schema changes.
- Android uses Capacitor 8 SystemBars CSS inset handling and app safe-area spacing to keep the OS status bar outside the app layout. The fixed top app bar reserves its own safe-area-aware layout height so scrolling content no longer collides with it.
- Backend and third-party integration rules are documented in [docs/backend-integration-contract.md](./docs/backend-integration-contract.md).
- Architecture, development guide, changelog and implementation status documentation.
- Database change control: migration ledger checks on PRs, timestamp/uniqueness validation, and a manual production migration workflow restricted to `main` and a protected GitHub environment. See [docs/operations-and-change-control.md](./docs/operations-and-change-control.md).
- GitHub Actions CI: dependency install, TypeScript type-check and Vite production build.
- Auth provider configuration is not complete until Google client credentials, the production redirect allowlist and an SMS provider are configured in the Supabase dashboard. Native Android OAuth deep-link callback setup also remains a separate release task. External providers requiring private credentials should be called from Supabase Edge Functions, not the mobile app.

## Supabase database status — verified

Applied migrations:

1. `20261228071101_initial_thalinest_schema`
2. `20261228071131_index_foreign_keys`
3. `20261228072811_seed_thalinest_planner_catalog`
4. `20261228073008_planner_grocery_functions`
5. `20261228073338_fix_planner_grocery_special_expressions`
6. `20261228074034_pantry_item_uniqueness`
7. `20261228075820_planner_suggestion_provenance`
8. `20261228081442_regional_home_food_atlas`
9. `20261228081838_seed_regional_sweets`
10. `20261228082344_regional_dish_images`
11. `20261228083224_expand_indian_home_food_catalogue`
12. `20261228083338_regional_food_photos_drinks_and_sides`

Verified public schema:
- 18 tables with RLS enabled on all 18.
- 6 food regions.
- 36 states and union territories.
- 17 cities.
- 15 cuisine records.
- 170 published regional home-food references across all 36 state/UTs and 6 broad regions.
- 15 active discovery categories.
- 7 records with verified Commons photo metadata (author, licence and source page); 163 use a placeholder.
- 6 published full starter recipes.
- 29 ingredients, 37 recipe/ingredient quantity rows, and 24 cooking steps.

Planner/database functions:
- `save_weekly_meal_plan` saves the authenticated user's seven-day plan and meal-slot recipe assignments.
- `build_grocery_list_from_plan` consolidates measured recipe requirements, scales servings, deducts matching pantry quantities, and upserts the user's grocery list.
- `planned_meal_recipes.selection_source` records whether a meal was generated as a daily suggestion or manually selected by the user. `save_weekly_meal_plan` validates and persists this source alongside each selection.
- Both functions are `SECURITY INVOKER`, use an empty fixed search path, and execute only for authenticated users. Existing RLS owner policies remain in effect.

Security advisor: no findings at the latest check.

Performance advisor: reports unused-index informational notices on this new database because it has not had meaningful production traffic; there are no unindexed foreign-key warnings.

No Supabase Edge Functions have been deployed yet. No live grocery provider endpoints, credentials, product stock/price feeds or authorised cart-write operations are connected. The app uses Supabase directly for its database and Auth features; migration deployment is still manual and requires the protected GitHub environment and secrets described in the operations guide.

## Authentication and operational readiness

- Live Supabase project is healthy with 18 public tables; all 18 have RLS enabled. The project has 12 applied migrations.
- Auth log check on 2026-12-28 found a Google authorization HTTP 400: `provider is not enabled`. Google sign-in must remain disabled until the provider is configured in Supabase Auth.
- An email signup request returned `email_address_invalid`; this needs investigation in the Auth email configuration and test address.
- The auth UI now has provider flags defaulting to disabled, 20-second request timeouts for in-app operations, visible errors and OAuth callback error handling.
- No successful auth user/profile or saved plan/grocery records were present at the time of the database counts check.
- A separate staging Supabase project has not been provisioned. Production migration deployment is manual from `main` and uses a protected GitHub environment once its reviewers and secrets are configured.

## Verification

- Latest pre-change successful GitHub Actions run: https://github.com/wiprovk-tech/thalinest/actions/runs/52250632035
- It passed TypeScript checks, the Vite production build, Android project creation and `assembleDebug`; the installable debug APK and SHA-256 checksum were uploaded as a workflow artifact.
- The regional food atlas database was verified by SQL: 170 published dish references, 36 state/UT records, 6 broad regions and 15 active categories. Both catalogue tables have RLS enabled and active/published SELECT policies only; an anonymous-role query returned 170 dishes and 15 categories.
- A transaction-scoped Supabase smoke test ran as a temporary authenticated user and was rolled back afterwards. It saved two meal slots and generated 12 consolidated grocery items.
- The same smoke test verified pantry subtraction (220 g of planned rice less 100 g in pantry = 120 g to buy) and that a purchased checkbox remains checked after grocery-list recalculation.
- Both database functions were also checked to reject unauthenticated callers.
- The new `selection_source` field and replacement RPC were verified in a transaction using an authenticated test user; a `daily_suggestion` assignment round-tripped into `planned_meal_recipes`. The user and test rows were rolled back.
- The temporary test user and all test rows were rolled back; no test account or test data was retained.

## Household collaboration milestone (2026-12-28)

- Added a reviewed migration for household records, household membership roles (owner, admin, member, cook) and expiring email-bound invitation records.
- Added RLS policies so members can read only their own household and roster; only household owners/admins can edit household details and manage invitations. Membership creation is restricted to authenticated database RPCs.
- Added atomic create_household, create_household_invitation and accept_household_invitation RPCs. Invitation tokens are 256-bit random values; only SHA-256 digests are stored. Acceptance checks the signed-in, confirmed account email, token, expiry and revocation state.
- Added a Household screen to create households, inspect membership counts/roles, issue invitation links for manual sharing, and list invitations. Invite links route directly into the screen and can be accepted after signing in with the invited email.
- The migration is committed to the feature branch but has not been applied to the live Supabase project. This follows the repository's protected, manual migration process.
- Remaining in this feature area: server-side email delivery via a Supabase Edge Function, member-removal/role-management controls, household-level preference aggregation, shared meal-plan and pantry authorization, and a cook-facing menu view. Until those are added and migrated, the existing meal plans and pantry remain user-scoped.

## Remaining work

- Review and correct the six starter recipes' quantities, authenticity, steps and source attribution with an editor / recipe reviewer before production reliance.
- Add pantry expiry-date alerts, storage locations and bulk inventory tools.
- Persist saved recipes to user accounts (implemented in the current feature branch using the existing `saved_recipes` table and user-scoped RLS).
- Complete household email delivery, member administration, family preference aggregation, shared meal-plan/pantry access and a cook-facing menu view (household foundation and manual invitation links are now implemented on this branch).
- All 170 regional references need local editorial review; prioritise underrepresented tribal, hill, coastal, island and Northeast food traditions.
- Convert selected regional references into complete, measured recipes with tested cooking steps, servings and verified ingredients before using them in meal planning or grocery calculations.
- Increase dish-specific photo coverage beyond the current 7 images, retaining image credits, licence details and source pages.
- Add unit coverage and browser-level end-to-end tests using a dedicated test environment.
- Add grocery provider credentials and verify commercial usage permissions before displaying live prices/stock.
- Obtain Blinkit / Zepto / BigBasket native cart-write permissions before enabling direct cart handoff.
- Build admin dashboard.
- Deploy a preview, run mobile QA, configure production environment variables and register the final domain.

## Environment and secrets

Copy `.env.example` to `.env` for local development.

Only the Supabase URL and publishable key belong in browser-exposed environment variables. Never commit a Supabase service-role key, database password, OpenAI secret, or grocery provider secret. Privileged provider and AI credentials belong in server-side Supabase Edge Function secrets.

## Important verification boundary

The signed-in planner and grocery-list flows are connected to the live Supabase database, and a transaction-scoped authenticated smoke test passed. The 170 regional entries are discovery-only references awaiting local review; their building-block ingredient lists are not measured recipe quantities. Seven have credited, licence-recorded photos, with designed placeholders for the rest. The six full starter recipes still require editorial validation. The app has not been deployed as a public production service. Live grocery prices, stock, orders and external cart operations are not connected.
