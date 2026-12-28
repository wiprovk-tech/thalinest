# Local Development

## Requirements
- Node.js 22.12.0 or later
- npm
- Git

## Setup
```bash
git clone https://github.com/wiprovk-tech/thalinest.git
cd thalinest
git checkout feature/thalinest-foundation
npm install
cp .env.example .env
```

Set the Supabase project URL and publishable key in `.env`. Do not add service-role keys or third-party API secrets to Vite environment variables.

## Run
```bash
npm run dev
```

## Validate
```bash
npm run typecheck
npm run build
npm run preview
```

## Supabase
The initial schema is stored in `supabase/migrations/20261228000100_initial_thalinest_schema.sql`.

Review the migration before applying it to a hosted project. All tables created in the public schema enable Row Level Security. Published recipe catalogue tables are read-only to app users; private user data uses ownership policies.

## Prototype data
The initial frontend includes example dishes and grocery comparison figures. These are not live availability or price data.
