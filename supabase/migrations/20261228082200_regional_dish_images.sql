ALTER TABLE public.regional_dishes
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS image_alt text,
  ADD COLUMN IF NOT EXISTS image_credit text,
  ADD COLUMN IF NOT EXISTS image_source_url text,
  ADD COLUMN IF NOT EXISTS image_license text,
  ADD COLUMN IF NOT EXISTS image_status text NOT NULL DEFAULT 'missing'
    CHECK (image_status IN ('missing','needs_review','verified'));

CREATE INDEX IF NOT EXISTS regional_dishes_image_status_idx
  ON public.regional_dishes(image_status) WHERE is_published = true;

COMMENT ON COLUMN public.regional_dishes.image_url IS 'Direct URL to a dish-specific image. Only use a source with verified reuse rights.';
COMMENT ON COLUMN public.regional_dishes.image_alt IS 'Accessible description of the actual dish image.';
COMMENT ON COLUMN public.regional_dishes.image_credit IS 'Required photo credit / author where licensed.';
COMMENT ON COLUMN public.regional_dishes.image_source_url IS 'Source page and license terms for the photo.';
COMMENT ON COLUMN public.regional_dishes.image_license IS 'License identifier and attribution obligations.';
COMMENT ON COLUMN public.regional_dishes.image_status IS 'missing until dish-specific image and reuse terms have been checked.';
