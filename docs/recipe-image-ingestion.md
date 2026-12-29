# Recipe image ingestion

ThaliNest stores licensed recipe photographs in Supabase Storage and records the original file page, creator credit, and licence on each recipe.

## Safety model

- Discovery uses the Wikimedia Commons API; it does not scrape restaurant sites.
- Candidate licences are limited to CC BY 4.0, CC BY-SA 4.0, CC0 1.0, and public-domain labels.
- Discovery is non-destructive: it writes a local review manifest only.
- A human must inspect the actual photograph and set both the recipe entry's `approved` and exactly one candidate's `approved` to `true`.
- The apply step uploads only approved candidates, checks the public object is reachable, then updates the matching published recipe.
- The `dish-images` bucket is public for reads. Uploads are performed server-side with the service-role key; no public upload policy is created.
- Never put `SUPABASE_SERVICE_ROLE_KEY` in Vite, a `NEXT_PUBLIC_*` variable, source control, or chat.

## Requirements

- Node.js 22.12+
- Dependencies installed from the repository lockfile (`npm ci`)
- Supabase project URL and service-role key available in the local shell

Set credentials in your shell or a local untracked `.env` file loaded by your own environment manager:

```bash
export SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVER_ONLY_SECRET"
```

## 1. Discover candidates

Start with a small batch:

```bash
node scripts/recipe-images.mjs --discover --limit 12
```

This creates `recipe-image-candidates.json` in the repository root. Open each Commons file page and inspect the image itself. Search results can be irrelevant even when their licence is acceptable.

For each suitable recipe, set the top-level entry's `approved` to `true`, and set `approved` to `true` on exactly one matching candidate. Leave all other candidates unapproved. Keep the file page and credit metadata intact.

## 2. Upload approved images

```bash
node scripts/recipe-images.mjs --apply recipe-image-candidates.json
```

The script creates the public `dish-images` bucket if it does not exist, with an 8 MiB limit and JPEG/PNG/WebP allowlist. It uploads to stable recipe-specific paths, verifies the public URL, and then updates `image_url`, `image_alt`, `image_credit`, `image_source_url`, `image_license`, and `image_status`.

It does not overwrite an existing recipe image URL because discovery selects only published recipes whose `image_url` is null. Run discovery in small batches until the catalogue is covered.

## 3. Verify

Check Storage > `dish-images` in the Supabase dashboard and run:

```sql
select
  count(*) filter (where image_url is not null) as recipes_with_images,
  count(*) filter (where image_status = 'verified') as verified_images,
  count(*) filter (where image_url is null) as still_missing
from public.recipes
where is_published = true;
```

Open a few returned `image_url` values in a browser and confirm that the photographs match the recipe cards. A row is marked verified only after the uploaded public object responds successfully.

## Notes

- The existing recipe UI already reads `image_url`; using Supabase public URLs means the app can display stored copies without depending on Wikimedia at render time.
- Do not mark an image verified merely because a URL exists. The script verifies the uploaded object, while human approval confirms the image-to-dish match and licence.
- If a Commons file's licence is not one of the explicitly accepted types, choose another image and do not force it through the manifest.
