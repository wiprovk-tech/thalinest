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
