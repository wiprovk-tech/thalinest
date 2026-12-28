# ThaliNest

**Your kitchen, in sync.**

ThaliNest is a mobile-first Indian kitchen companion for regional food discovery, daily and weekly meal planning, household cooking coordination, pantry tracking, and grocery comparison.

## Product direction

- Discover Indian dishes by broad food region, state, city, and cuisine.
- Remember a user's saved preferences and keep filters out of the way until requested.
- Build complete Indian meals from multiple recipe components.
- Plan today, tomorrow, three days, or a full week.
- Coordinate menus with family members and home cooks.
- Convert meal plans into consolidated grocery lists and subtract pantry inventory.
- Compare product availability across grocery services.
- Hand off to an external grocery cart only where the provider explicitly authorizes it. ThaliNest does not process grocery payments.

## Brand

- Name: ThaliNest
- Tagline: Your kitchen, in sync.
- Primary red: `#E23744`
- Supporting colours: `#1C1C1C`, `#F8F8F8`, `#FFF5F6`, `#FFFFFF`

## Planned technology

- React + TypeScript + Vite
- Tailwind CSS
- Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- GitHub for source control
- PWA first; Expo/React Native considered for native mobile apps later

## Project status

The repository was empty when inspected on 2026-12-28. The Supabase project supplied for ThaliNest is active, but its `public` schema initially contained no tables, no recorded migrations, and no Edge Functions.

See [THALINEST_IMPLEMENTATION_STATUS.md](./THALINEST_IMPLEMENTATION_STATUS.md) for the implementation roadmap, verified project state, and open dependencies.

## Development principles

1. Preserve existing user data and working functionality.
2. Commit changes on feature branches and review them before merging to `main`.
3. Keep all secrets out of Git.
4. Enable Row Level Security on exposed Supabase tables.
5. Never present mock grocery prices or stock as live data.
6. Do not invent private grocery cart endpoints or automate checkout without authorization.
7. Validate recipe and ingredient data before publishing.
