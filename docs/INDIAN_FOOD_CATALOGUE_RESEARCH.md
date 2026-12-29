# ThaliNest Indian food catalogue — research and editorial standard

Last reviewed: 28 December 2026

## Why the catalogue is split into two layers

ThaliNest keeps two different kinds of content separate:

1. **Regional dish references** in `regional_dishes` are discovery records. They capture a dish name, local-language name where available, state, food region, meal context, common ingredients, a short description and a reference. They are not automatically step-by-step recipes.
2. **Recipe guides** in `recipes`, `recipe_ingredients` and `recipe_steps` are the items that can be used by meal planning and grocery calculations. A usable guide needs measured ingredients, servings, preparation and cooking times, and ordered cooking steps.

The 170 existing regional references intentionally remain marked `needs_local_review`. They should not be described as locally verified recipes. The Food Atlas makes that distinction visible.

## Research sources

The initial research used government and scholarly sources to establish regional breadth and food identity:

- **FSSAI / Ministry of Health and Family Welfare — Eat Right Thalis of India.** A regional reference covering state thalis across North, South, East, West and North-East India. It documents state-specific eating patterns, ingredients, food vocabulary and everyday/festive meal contexts. [Official PDF](https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf).
- **FSSAI / Ministry of Health and Family Welfare — Healthy Recipes for Defence.** Includes recipe sections across finger millet, little millet, amaranth, proso, kodo, barnyard and buckwheat, and discusses terrain-specific food. This supports treating millet dishes as everyday regional food, not a token diet category. [Official PDF](https://fssai.gov.in/docs/EATRIGHTINDIA/Healthy%20food%20for%20Defence_Final.pdf).
- **Incredible India — Assam.** Regional context for Masor Tenga, Khar, Pitha, banana-flower and other Assamese preparations. [Assam food guide](https://www.incredibleindia.gov.in/en/assam/guwahati/11-traditional-dishes-of-assam-you-must-try-in-guwahati).
- **Incredible India — Bihar.** Regional context for Litti Chokha, Sattu Paratha and other Bihari dishes. [Bihar food guide](https://www.incredibleindia.gov.in/en/bihar/patna/15-must-have-local-dishes-in-patna).
- **Incredible India — Gujarat.** Regional context for Gujarati thali, Dhokla and Undhiyu. [Gujarat food guide](https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/ahmedabad/food-and-cuisine.html).
- **Incredible India — Rajasthan.** Regional context for Dal Baati Churma, Laal Maas, Gatte ki Sabzi and festival foods. [Rajasthan overview](https://www.incredibleindia.gov.in/en/rajasthan).
- **Incredible India — Tamil Nadu.** Highlights sub-regional traditions including Kongunadu and Nanjil Nadu, and the variation between everyday, coastal and temple foods. [Tamil Nadu food guide](https://www.incredibleindia.gov.in/en/tamil-nadu/chennai/a-foodies-guide-to-trying-local-cuisine-in-chennai-and-tamil-nadu).
- **Regional Food Diversity of Traditional Indian Cuisines** (CSIR-CFTRI researchers, 2012). A study mapping regional cuisine traditions to major ingredient groups and discussing intra-regional as well as inter-regional variety. [Journal record](https://indianjournals.com/article/is-18-3-004).
- **Ethnic food culture of Chhattisgarh state of India** (2021, open-access review). Documents the central role of rice and the breadth of local greens, tubers and roots in Chhattisgarh food culture. [Journal article](https://link.springer.com/article/10.1186/s42779-021-00103-6).

These sources establish cultural and regional context. They do not mean that every family method or quantity in ThaliNest is copied from, certified by, or endorsed by the source.

## Recipe batch added

The first structured expansion adds 30 home-style recipe guides. Together with the 6 original guides, the live catalogue now contains 36 published recipes.

Coverage includes 19 states across all 6 food regions. The new recipe set includes breakfast and tiffin (Pesarattu, Puttu with Kadala, Kanda Poha, Methi Thepla, Kuzhi Paniyaram, Sattu Paratha, Dhuska, Ragi Idli, Khaman Dhokla, Sarva Pindi, Neer Dosa and Faraa), and meal dishes from Andhra Pradesh, Kerala, Goa, Gujarat, Maharashtra, Rajasthan, Himachal Pradesh, Bihar, Jharkhand, Odisha, West Bengal, Assam, Sikkim, Jammu and Kashmir, Karnataka, Telangana, Tamil Nadu and Chhattisgarh.

Every new guide has ingredient rows and ordered preparation steps. The quantities are practical household starting quantities, not laboratory measurements. Seasoning, water absorption, heat and texture vary by ingredient, equipment and household.

## Editorial status and guardrails

- New guides are tagged `home_style_guide`, `regional_food` and `editorial_review_pending`. The user interface calls them home-style guides and explains that household methods vary.
- Food Atlas references remain separate from planner recipes. Entries marked `needs_local_review` are discovery references only, not verified recipe cards.
- Local review should verify local name/script, geographic attribution, seasonal context, ingredient substitutions and the cooking sequence with a cook or knowledgeable contributor from that tradition.
- Never invent a canonical state-wide recipe where a dish varies by district, community, religion or household. Describe the version represented and keep variations visible.
- Do not add unverified nutrition or health claims. Nutrition data should be calculated from structured ingredients or sourced from a suitable authoritative database.
- Photo assets must use a verified image source, licence and attribution. Until then, the app uses an illustrated fallback instead of an unrelated stock photo.

## Recommendation and planning principles

The weekly menu should:
- avoid repeating the same recipe until the available eligible pool has been used;
- avoid consecutive repeats when alternatives exist;
- balance cuisines and states over the week;
- respect explicit region, state, cuisine and food-type preferences;
- default to all-India discovery. Device location is a suggestion for local discovery, not an automatic restriction on what a household can eat.

## Next editorial waves

1. Add reviewed recipes for currently underrepresented states and Union Territories, especially the North-East, Himalayan, island and tribal food traditions.
2. Add separate everyday, festival, seasonal, fasting and occasion collections without treating them as interchangeable.
3. Create recipe-level review states and contributor attribution once local cooks begin reviewing and submitting family methods.
4. Expand photo coverage using verified, reusable licences.
5. Add a seasonal calendar only where crop/harvest timing and local seasonality are sourced; do not assume all of India shares one calendar.


## 28 December 2026 implementation audit and research update

A live read-only audit of the ThaliNest Supabase catalogue on 28 December 2026 found:

- **36 published, grocery-capable recipe guides** across 19 states and 25 cuisine labels.
- **170 published Food Atlas references** across 36 states/UTs; all 170 remain tagged `needs_local_review`. They are discovery references, not measured recipes.
- Recipe coverage is not balanced: 16 South Indian, 7 West Indian, 5 East Indian, 4 North Indian, 3 Northeast Indian and 1 Central Indian guides.
- Meal-slot overlap counts are 14 breakfast, 23 lunch, 20 dinner and 8 snack records. There are 31 vegetarian and 5 non-vegetarian guides; no egg-specific recipe was present in this audit.
- All 36 published recipe records had ingredient rows and ordered step rows in the database. The count of steps was typically four per recipe; this is a baseline guide format, not proof of household validation.

The audit explains why the product can still feel narrow despite the Food Atlas: the discovery index is much larger than the cooking-ready library, and recipe coverage remains strongly uneven across regions and states.

### Additional authoritative context

- **NITI Aayog, Divya Bharat — A Window to the Soul of India (published 17 April 2026).** Its state-wise cultural and cuisine chapters describe foods such as Assamese Khar, Masor Tenga, Poita Bhat, Til Pitha and Koldil Bhaji, and explicitly distinguish local and community foodways. [Publication page](https://www.niti.gov.in/node/2250). This is useful for food identity and cultural context; it is not a standardized recipe or ingredient-quantity source.
- **FSSAI / Ministry of Health and Family Welfare, Eat Right Thalis of India.** The official book has state-specific chapters across North, South, East, North-East and West India. It notes that state-cuisine summaries have district- and city-level variation and that regional thalis should draw on local vegetables and traditional culinary practices. [Official PDF](https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf).
- **CSIR-CFTRI researchers, Regional Food Diversity of Traditional Indian Cuisines (2012).** The paper maps regional cuisines to major ingredient groups and discusses shared traditions within regions. [Institutional repository record](https://ir.cftri.res.in/12658/).

### Product and editorial decisions

- The meal planner keeps food type as a hard user constraint but now progressively broadens from the selected region/state/cuisine to All India when the preferred pool has no unused recipe for that meal slot. It uses all eligible distinct recipes before repeating one.
- The Home recipe shelf now rotates a six-recipe daily selection that intentionally spreads across regions, states, cuisines and meal styles. Searching reveals every matching published guide; a separate control expands the full catalogue.
- Do not mark the 170 discovery records as locally reviewed, or silently turn their ingredient lists into grocery quantities. A recipe needs its own measured ingredients, serving yield, ordered method and traceable source.
- The next content wave should be chosen by missing-region/state and meal-slot coverage, with additional Northeast, Himalayan, island, tribal, coastal and underrepresented food traditions. Add recipes only as clearly labelled home-style guides until a cook from the relevant tradition has reviewed them.


## Recipe expansion wave 2 — 28 December 2026

A second batch added **18 additional structured home-style guides spanning 17 previously uncovered states/UTs**. It was applied to the production Supabase database on **29 December 2026**. The records include starting quantities, servings, prep/cook times and ordered steps, and each remains labelled `editorial_review_pending`.

| State / UT gap addressed | New guide | Regional evidence used |
|---|---|---|
| Madhya Pradesh | Malwa Bhutte ka Kees | Incredible India describes grated maize cooked with ghee, milk and spices. |
| Andaman and Nicobar Islands | Andaman Coconut Fish Curry | NITI Aayog describes locally caught fish in coconut gravy with rice. |
| Chandigarh | Chandigarh Naan with Chana | NITI Aayog describes tandoor-baked naan with spiced chana and chutney. |
| Delhi | Old Delhi Nalli Nihari | Incredible India describes Old Delhi nihari as a slow-cooked breakfast stew. |
| Haryana | Haryanvi Bajra Roti with Bathua Raita | NITI Aayog records bajra roti and bathua raita among Haryana foods. |
| Ladakh | Ladakhi Paba with Tangtur | NITI Aayog describes barley-based paba with a buttermilk-based vegetable curry. |
| Uttar Pradesh | Awadhi Mutton Dum Biryani | Incredible India and NITI Aayog describe Lucknow/Awadhi dum-style biryani. |
| Uttarakhand | Garhwali Chainsoo | NITI Aayog identifies Chainsoo as a roasted black-gram preparation. |
| Arunachal Pradesh | Monpa Zan Millet Porridge | NITI Aayog describes Zan as a Monpa millet porridge served with meat or vegetable stew. |
| Manipur | Manipuri Vegetable Eromba | Kamjong District Administration lists Eromba; regional food documentation records vegetable-and-chilli versions, including variations with or without fermented fish. |
| Meghalaya | Khasi Jadoh | NITI Aayog describes red rice cooked with pork and spices. |
| Mizoram | Mizo Vegetable Bai | NITI Aayog describes Bai as a vegetable stew with fermented soybeans or pork; this record is the vegetarian variant. |
| Nagaland | Nagaland Axone Pork | NITI Aayog describes Axone Pork as pork cooked with fermented soybeans, a distinct Naga preparation. |
| Tripura | Tripuri Wahan Mosdeng | NITI Aayog describes a pork dish with green chillies, onion and roasted spices. |
| Lakshadweep | Lakshadweep Maas Riha | NITI Aayog describes a creamy tuna curry with coconut and island spices. |
| Lakshadweep | Lakshadweep Kilanji | The Coconut Development Board / CPCRI documents the rice-and-egg crepe served with coconut milk sweetened with local coconut jaggery. |
| Puducherry | Puducherry Kari Meen Varuval | NITI Aayog describes a spicy fried fish preparation using pearl spot or pomfret. |
| Dadra and Nagar Haveli and Daman and Diu | Dadra & Nagar Haveli Suran Bhaji | NITI Aayog identifies the spicy yam preparation in local food traditions. |

### Evidence and limits

- [NITI Aayog — Divya Bharat: A Window to the Soul of India](https://www.niti.gov.in/node/2250) is used for state-wise food identity and dish descriptions. It is not a standardized recipe or source for the exact quantities in the app.
- [Incredible India — Malwa cuisine](https://www.incredibleindia.gov.in/en/madhya-pradesh/indore/malwa-cuisine-of-madhya-pradesh), [Delhi food and cuisine](https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/delhi/food-and-cuisine.html), and [Uttar Pradesh culinary journey](https://www.incredibleindia.gov.in/en/destinations/uttar-pradesh) provide region-specific dish context.
- [Kamjong District Administration — Culinary Delights](https://kamjong.nic.in/culinary-delights/) documents Manipuri Eromba and other regional dishes. The Indian Journal of Home Science article [Traditional Manipuri cuisine documentation](https://kiran.nic.in/pdf/IJHF/Special_Issue_2019/19.pdf) discusses vegetable combinations and Eromba variations.
- [Central Plantation Crops Research Institute / Coconut Development Board — Coconut Enterprises in Lakshadweep](https://cpcri.gov.in/filemgr/webfs/publication/Coconut_Enterprises_in_Lakshadweep.pdf) records the local coconut-jaggery tradition and Kilanji pairing.

**Important product rule:** the linked sources support dish identity and regional context. ThaliNest’s measured quantities and step sequences in this wave are practical household adaptations, not quotations, certified methods or claims of a single canonical recipe. Each guide is explicitly pending local cook review. Meat, fish, fermented ingredients and vegetarian adaptations are labelled as such; a vegetarian adaptation must not be mistaken for the only traditional form.

The migration is idempotent by recipe slug and was applied to production on 29 December 2026. A post-migration audit verified **54 published guides across all 36 state/UT records**, with 42 cuisine records, 40 vegetarian guides, 13 non-vegetarian guides and 1 egg guide. Meal-slot eligibility is 20 breakfast, 39 lunch, 32 dinner and 11 snack guides. Every published guide has ingredient rows and ordered steps. All 54 remain explicitly marked `editorial_review_pending`; production availability is not local-cook validation. This is a coverage milestone, not a claim that the catalogue represents the full culinary depth of those places.


### How pending guides appear in the app

Both seed waves mark their new guides with the `editorial_review_pending` category. The Home and recipe-detail UI reads that field and shows an explicit **Local cook review pending** label and explanation. `is_published=true` here means the guide is available for transparent in-app discovery; it does not mean that the recipe has been reviewed, certified or is the canonical form for a community. A local cook/editor can validate ingredients, names, method, seasonality and substitutions before removing the pending category.


## Meal planner interaction and image operations — 29 December 2026

### Product interaction

The weekly planner should present a chosen day as three image-led meal panels: breakfast, lunch and dinner. Each panel shows the meal name, description, regional/cuisine context, dietary type, preparation time, household servings and a useful preview of measured ingredients. The full recipe guide exposes all ingredient amounts and the ordered cooking method. The existing normalized planner tables remain the source of truth for saved weekly plans; recipe ingredient and step records remain attached to the canonical recipe rather than being copied into an unrelated planner blob.

### Image data contract and current coverage

Recipe photography is stored with `recipes.image_url`. Food Atlas reference photography uses `regional_dishes.image_url` together with `image_alt`, `image_credit`, `image_source_url`, `image_license` and `image_status`. A photo is ready for prominent product display only after its source and reuse permissions have been checked. Do not scrape or reuse Swiggy, Zomato, Ownly, Toing or restaurant-listing photographs unless the rights holder has explicitly licensed the image for this use.

A live read-only audit on 29 December 2026 found **6 of 60 published recipe records** with a non-empty image URL and **7 published regional reference records** with an image URL. This is not enough for a photo-first catalogue. Until reviewed assets are added, show a deliberate branded/illustrated fallback rather than an unrelated photo. If an image fails to load, hide the failed element without hiding the fallback.

### Meal trend research and provenance

Zomato, Swiggy and comparable food-delivery services are useful references for familiar discovery patterns: prominent dish photography, scannable names, cuisine labels, context and clear details. Their private customer-level order histories are not a public dataset and must not be scraped or represented as a representative population survey.

To learn what households eat by time of day, collect voluntary ThaliNest meal logs or a properly permissioned, anonymized partner dataset. At minimum, record meal date, meal slot, dish/recipe identifier, region, food preference, servings, source and consent metadata. Aggregate only after an appropriate privacy threshold; show sample size, geography and collection period. Never imply that anecdotal menu entries represent all Indian households.

### Photo curation checklist

1. Prefer original ThaliNest photography or images with a documented commercial reuse licence.
2. Store an image URL or Supabase Storage object path, descriptive alt text, creator/credit, source page, licence identifier and review status together.
3. Confirm that the photograph depicts the actual recipe variant, not merely a similar-looking dish.
4. Use consistent landscape crops for planner cards and a larger source image in recipe detail. Keep attribution accessible.
5. Upload owned/licensed assets to a dedicated Supabase Storage bucket. Choose public or authenticated access based on content rights; retain original source and credit with the recipe record.
6. Keep a branded placeholder until approval. A delivery listing, restaurant photo, social post or search thumbnail is not permission to reuse it.
