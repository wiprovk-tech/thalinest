# ThaliNest Indian food catalogue — research and editorial standard

Last reviewed: 29 December 2026

## Why the catalogue is split into two layers

ThaliNest keeps two different kinds of content separate:

1. **Regional dish references** in `regional_dishes` are discovery records. They capture dish names, regional context, meal occasions, common ingredients and editorial references. They are not automatically measured recipes.
2. **Recipe guides** in `recipes`, `recipe_ingredients` and `recipe_steps` are cooking-ready records. A usable guide needs measured ingredients, servings, preparation and cooking times, and ordered cooking steps.

A discovery entry must never be silently presented as a verified recipe. New guides remain labelled as editorial review pending until a knowledgeable local cook has reviewed their name, ingredients, method, substitutions and context.

## Meal planner interaction standard

The weekly planner presents one selected day with three image-led meal panels: breakfast, lunch and dinner. Each panel should surface the dish name, useful description, regional/cuisine context, dietary type, prep/cook time, household servings and a preview of measured ingredients. The full recipe guide exposes the complete ingredient list and cooking method. The current weekly plan and grocery workflows remain backed by the normalized `meal_plans`, `planned_meals` and `planned_meal_recipes` records; recipe ingredients and steps stay attached to the canonical recipe rather than being copied into a planner JSON blob.

## Image data contract and current coverage

Recipe photography is stored with `recipes.image_url`. Food Atlas reference photography uses `regional_dishes.image_url` with `image_alt`, `image_credit`, `image_source_url`, `image_license` and `image_status`. A photo is ready for prominent display only after its source and reuse permissions have been checked. Never scrape or reuse Swiggy, Zomato, Ownly, Toing or restaurant-listing photographs unless the rights holder has explicitly licensed the image for this use.

The live database audit on 29 December 2026 found **6 of 60 published recipe records** with a non-empty image URL and **7 published regional records** with an image URL. This is not enough for a photo-first catalogue. Until reviewed assets are added, show a deliberate branded/illustrated fallback rather than an unrelated photo. If an image fails to load, hide the failed element without removing the fallback.

## Meal trend research and provenance

Zomato, Swiggy and comparable food-delivery services are useful references for familiar discovery patterns: prominent dish photography, scannable names, cuisine labels, context and clear details. Their private customer-level order histories are not a public dataset and must not be scraped or represented as a representative population survey.

To learn what households eat by time of day, collect voluntary ThaliNest meal logs or a properly permissioned, anonymized partner dataset. At minimum, record meal date, meal slot, dish/recipe identifier, region, food preference, servings, source and consent metadata. Aggregate only after an appropriate privacy threshold; show sample size, geography and collection period. Never imply that anecdotal menu entries represent all Indian households.

## Photo curation checklist

1. Prefer original ThaliNest photography or images with a documented commercial reuse licence.
2. Store an image URL or Supabase Storage object path, descriptive alt text, creator/credit, source page, licence identifier and review status together.
3. Confirm that the photograph depicts the actual recipe variant, not merely a similar-looking dish.
4. Use consistent landscape crops for planner cards and a larger source image in recipe detail. Keep attribution accessible.
5. Upload owned/licensed assets to a dedicated Supabase Storage bucket. Choose public or authenticated access based on content rights; retain original source and credit with the recipe record.
6. Keep a branded placeholder until approval. A delivery listing, restaurant photo, social post or search thumbnail is not permission to reuse it.

## Recipe editorial guardrails

- Recipe quantities are practical household starting points, not laboratory measurements.
- Cooking time, heat, texture and seasoning vary with ingredients, equipment and household practice.
- Do not add unverified nutrition or health claims.
- Describe local variants and do not invent one canonical recipe for a dish that differs by district, community or household.
- Regional references support cultural context; they do not certify a recipe's quantities or cooking sequence.

## Recommendation principles

- Avoid repeating a recipe until the eligible pool has been used; avoid consecutive repeats when alternatives exist.
- Balance cuisines and states across a week.
- Respect explicit food preferences.
- Use the user's regional preference as a starting point, not a hard lock: broaden suggestions across India when the local pool is exhausted.
