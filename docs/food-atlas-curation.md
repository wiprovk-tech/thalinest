# India Regional Home-Food Atlas

Last updated: 2026-12-28

## Purpose

The ThaliNest Explore catalogue is an editorially curated starting index of dishes and food traditions associated with households and regions across India. It is designed to make regional dishes discoverable by geography, meal, food type and preparation category.

It is **not** a statistical ranking of India's most-loved dishes. There is no reliable national survey in the material used here that ranks specific home-cooked recipes across all Indian households. Household diets vary by state, district, community, religion, season, income, migration history and family practice.

## Evidence and research approach

The initial set uses government and public tourism material to ground dish names, regional context and food-system patterns:

- Food Safety and Standards Authority of India (FSSAI), [Eat Right India Thali](https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf). This is a state- and community-oriented collection of thali traditions, including everyday and festive food contexts and local ingredients.
- Ministry of Statistics and Programme Implementation (MoSPI), [Household Consumption Expenditure Survey (HCES)](https://www.mospi.gov.in/). HCES measures household quantities and expenditure across food groups. It is useful context for food-consumption patterns, but it does not prove that a named dish is a national favourite.
- Incredible India, [Tamil Nadu food guide](https://www.incredibleindia.gov.in/en/tamil-nadu/chennai/a-foodies-guide-to-trying-local), [Assam](https://www.incredibleindia.gov.in/en/assam), and [Odisha/Puri regional dishes](https://www.incredibleindia.gov.in/en/odisha/puri/15-famous-dishes-of-odisha-to-try-while-visiting-puri). These give state-specific examples and local cuisine context.
- ICMR-INDIAB research on [regional dietary patterns](https://www.nature.com/), which provides broader evidence that staple cereal patterns vary materially by region. It is not a recipe popularity dataset.

Each dish record carries its source label and URL. General references are labelled as such; a state-specific page is used where one was available. Before production-grade editorial claims, the source should be narrowed to dish-specific references and validated by a local reviewer.

## Initial database coverage

- 6 broad food regions.
- 36 state and Union Territory records.
- 170 published regional-dish references, with at least four starter references linked to each state/UT.
- 15 controlled categories, including everyday meals, tiffin, grain dishes, breads, dals, vegetables, meat/fish/eggs, snacks, sweets, accompaniments, fermented foods, soups, drinks, salads and pickles.
- 7 dish-specific images with source pages, author credits and reuse licences recorded in the database.
- All 170 entries are marked `needs_local_review`.

The first 152 records provide an even starter baseline of four state/UT-linked examples each; additional food, drink, salad, pickle and sweet references deepen selected traditions. This is not an exhaustive or proportional map of culinary diversity. Category depth remains uneven and is not a claim that a region has no dishes in a sparsely populated category.

## Taxonomy

The 15 category slugs are:

1. `everyday-meal`
2. `breakfast-tiffin`
3. `rice-millet`
4. `breads-pancakes`
5. `dal-legumes`
6. `vegetable-curries`
7. `fish-meat-eggs`
8. `snacks`
9. `sweets-festival`
10. `accompaniments`
11. `fermented-foods`
12. `soups-stews`
13. `drinks-cooling`
14. `salads-raw`
15. `pickle-preserves`

Every dish also has meal slots, food type and a household context: everyday table, breakfast/tiffin, seasonal, festival/occasion or regional specialty.

## Data model and product boundaries

- `dish_categories` is the controlled, display-ordered category list.
- `regional_dishes` contains discovery metadata: state, broad region, local name where available, description, category, meal slots, food type, common building blocks, cooking style and source metadata.
- `recipes`, `recipe_ingredients` and `recipe_steps` remain the source of truth for full cooking instructions and measured shopping quantities.

Do not feed a regional-dish reference into the grocery calculator. It must first become an independently reviewed recipe with ingredient amounts, units, serving yield and ordered cooking steps. This avoids implying that an illustrative ingredient list is a measured shopping requirement.

The two new public-read tables have RLS enabled. Anonymous and authenticated clients can only read active categories and published dish references. There are no public insert, update or delete policies on these catalog tables.

## Explore UI

The dedicated Explore tab supports:

- Search by dish, local name, state, region, category or common ingredient.
- Broad food-region filtering, with state names searchable in dish text (no state-selection step is required).
- Vegetarian, egg and non-vegetarian filtering.
- Breakfast, lunch, dinner and snack filtering.
- Category chips.
- Detail view with local name, context, building blocks, cooking style and source link.
- A visible note explaining that the collection is representative and not a popularity ranking.
- A visible local-review status while the starter entries are awaiting review.
- A location-informed food-region default, with All India and manual region changes always available.
- Larger dish cards with consistent image framing, seven attributed Commons images, and a designed Photo coming soon placeholder when no dish-specific image is verified.

## Dish photography and licensing

The current seven photo records link directly to Wikimedia Commons files, with the file page retained for attribution and licence terms. Credits and licences are displayed in the dish detail view:

| Dish | Author | Licence | Source page |
|---|---|---|---|
| Idli Sambar | Anugya..Chidar | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Idli_Dosa_with_sambar.jpg |
| Khaman Dhokla | Sojanya | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Gujarati_Dhokla.jpg |
| Macher Jhol | Rohitkhan5 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Bengali_fish_curry.jpg |
| Hyderabadi Biryani | ArulkumarRajamani | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Briyani_food.jpg |
| Dal Baati Churma | Nirmalbansal62 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Rajasthani_Dal_Bati_churma.jpg |
| Puttu | Ramesh NG | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Puttu_-_Kerala_food.jpg |
| Vada Pav | Rutvi Mistry | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vada_Pav-Indian_street_food.JPG |

The image `object-fit: cover` framing is a display crop; the original file and licence page remain linked. Do not reuse a generic thali photograph as if it depicts an individual dish. A placeholder is preferable to a misleading image. Before using a photograph in a commercial context, confirm the exact file's licence and attribution obligations again and consider storing a compliant copy in ThaliNest-managed storage with the attribution metadata preserved.

## Editorial review workflow

Before changing an entry to `locally_reviewed`:

1. Confirm dish spelling and local-language name with a person familiar with that state/district/community.
2. Verify the preparation and household context against a dish-specific, reputable source or a documented family recipe.
3. Record common regional variants and avoid presenting one community's version as universal for the whole state.
4. Confirm food type and meal slot; record common variations where relevant.
5. For a full recipe, test ingredient quantities, unit conversions, servings and steps independently.
6. Use licensed or original imagery only; image choice must match the actual dish.
7. Keep source attribution and review date traceable.

## Next expansion targets

- Expand beyond the current even starter baseline, prioritising underrepresented tribal, hill, coastal, island and Northeast food traditions.
- Increase dish-specific photo coverage; 163 current references intentionally show a placeholder until a matching, reusable image is found.
- Add source-verified sweets, festival foods, chutneys, pickles and preserved preparations.
- Add district/city and cuisine associations only when supported by the evidence.
- Gather opt-in home-cook contributions with attribution and moderation rather than treating submissions as verified facts.
- Add dish popularity metrics only from clearly described user actions (for example saves or meal-plan additions), and label them as ThaliNest usage signals rather than national preferences.
- Promote a discovery entry into a grocery-capable recipe only after recipe-level validation.

## Current limitation

The catalogue is a research-backed starter index, not a complete survey of Indian home cooking. All 170 current dish entries are awaiting local editorial review. Seven dish images have recorded authorship and licence details; other records display a placeholder. The data is suitable for browsing and product discovery; it is not yet a verified recipe corpus or a source for claims about what all Indian households cook most often.
