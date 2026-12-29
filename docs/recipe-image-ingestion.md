# Dish image ingestion

The automated job searches the Openverse public image catalogue, downloads suitable results, uploads the image bytes to the public Supabase Storage bucket `dish-images`, and maps the resulting public URL to the matching row in both `public.recipes` and `public.regional_dishes`.

## Sources and attribution

- Openverse API search: `https://api.openverse.org/v1/images/`.
- Search is filtered to CC0, CC BY, CC BY-SA, and public-domain-mark results; non-commercial and no-derivatives results are excluded.
- Each row retains the source landing page, creator, licence and licence URL in its image metadata fields.
- Openverse itself cautions that licence metadata can be inaccurate. Uploaded images are marked `needs_review`, not editorially verified. A person should inspect the image and original source page before treating it as approved.
- Search matching uses dish title/tags and a relevance threshold; no generic stock-food fallback is intentionally used.

## Automated GitHub Action

The `Populate dish photos` workflow runs on changes to the ingestion script and can be run manually from GitHub Actions. It processes up to 250 missing-image rows per table by default. It reads `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from GitHub Actions secrets; never expose the service-role key to browser code, commit it, or paste it into chat.

The workflow:
1. Reads rows with a null `image_url` from both dish tables.
2. Searches Openverse for each dish.
3. Downloads a matching image, validates MIME type and size, and uploads it to `dish-images/<table>/<row-id>.<ext>`.
4. Verifies the public Storage URL with a HEAD request.
5. Updates `image_url`, `image_alt`, `image_credit`, `image_source_url`, `image_license`, and `image_status` on the exact row.
6. Saves an ingestion report as a GitHub Actions artifact.

Existing non-empty image URLs are not overwritten. Rows without a relevant candidate remain empty for later search/review. All automated uploads remain `needs_review` until a human confirms the photo depicts the intended dish and the source's licence information is correct.

## Local run

Requires Node.js 22.12+ and installed dependencies:

```bash
export SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
export SUPABASE_SERVICE_ROLE_KEY="YOUR_SERVER_ONLY_SECRET"
IMAGE_LIMIT=250 node scripts/recipe-images.mjs
```

The script creates the public bucket if needed and uses only server-side credentials for upload and database writes.
