# ThaliNest Architecture

## Frontend
React + TypeScript + Vite with a responsive mobile-first interface and PWA app shell.

Primary customer navigation:
- Home / discovery
- Plan
- Shop
- Saved

The initial UI uses demo content when Supabase is not configured or when there are no published recipes.

## Backend
Supabase provides:
- PostgreSQL database
- Authentication
- Storage for recipe and user images
- Edge Functions for privileged integrations
- Row Level Security for user-owned data

## Regional taxonomy
Food region, state / union territory, city and cuisine are separate dimensions. The first schema stores a primary region, state, city and cuisine on each recipe. A future recipe-to-cuisine many-to-many junction can be added if editorial needs require multiple classifications per recipe.

## Meal planning
A meal plan contains dated meal slots. A meal slot can contain multiple recipe components, supporting complete Indian meals such as rice + sambar + poriyal + curd.

## Grocery calculation
Ingredient arithmetic and unit conversion must be deterministic. Consolidate compatible units across selected recipe components, then subtract pantry inventory where the user has entered a known quantity. Never infer pantry quantities.

## Grocery providers
Each provider must be isolated behind a server-side adapter:
- Blinkit
- Zepto
- BigBasket

Product search / availability and native cart-write permission are separate capabilities. Provider API keys remain in Edge Function secrets. The app must not simulate live results or claim an item was added without provider confirmation.

## Security
- Enable RLS on every exposed table.
- Public users can read only active taxonomy and published recipe content.
- Authenticated users can read and modify only their own profile, plans, pantry, saved recipes and grocery lists.
- Never expose service-role keys in the frontend.
- Privileged provider operations run server-side.
