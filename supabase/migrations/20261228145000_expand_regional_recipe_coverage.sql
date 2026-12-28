begin;

-- Wave 2: fill the most visible state/UT recipe gaps using traceable regional
-- context sources. Every guide remains marked editorial_review_pending.
-- The methods and household quantities below are ThaliNest adaptations,
-- not copied or certified recipes; local cook review is still required.

insert into public.cuisines(state_id,name,slug,description)
select s.id,v.name,v.slug,v.description
from (values
('andaman-and-nicobar-islands','Andaman Islands','andaman-islands','Island cooking shaped by locally caught seafood, coconut and tropical ingredients.'),
('chandigarh','Chandigarh','chandigarh','Urban Punjabi-influenced food culture, including tandoor breads and chana dishes.'),
('delhi','Delhi','delhi','Old Delhi and contemporary capital food traditions, including slow-cooked meat and street foods.'),
('haryana','Haryanvi','haryanvi','Haryanvi home foods featuring bajra, seasonal greens, dairy and robust breads.'),
('ladakh','Ladakhi','ladakhi','High-altitude food traditions featuring barley, dairy, warming soups and preserved foods.'),
('madhya-pradesh','Malwa','malwa','Malwa regional cooking, including maize, wheat, pulses and seasonal street foods.'),
('uttarakhand','Garhwali','garhwal','Garhwali home cooking featuring local pulses, grains, greens and mountain produce.'),
('arunachal-pradesh','Arunachali (Monpa)','arunachali-monpa','Monpa and other Arunachal food traditions using millet, local greens and seasonal stews.'),
('manipur','Manipuri','manipuri','Manipuri food traditions featuring rice, seasonal vegetables, freshwater fish, herbs and fermented ingredients.'),
('meghalaya','Khasi','khasi','Khasi food traditions featuring red rice, pork, herbs and local vegetables.'),
('mizoram','Mizo','mizo','Mizo home foods featuring vegetable stews, fermented soybeans, greens and rice.'),
('nagaland','Naga','naga','Naga food traditions featuring smoked meats, fermented ingredients, bamboo shoot and local greens.'),
('tripura','Tripuri','tripuri','Tripura food traditions featuring pork, green chillies, local herbs, rice and fish.'),
('lakshadweep','Lakshadweep','lakshadweep','Island cuisine shaped by tuna, coconut, rice and maritime foodways.'),
('puducherry','Puducherry','puducherry','Coastal Tamil and Creole-influenced food traditions, including seafood and coconut-based preparations.'),
('dadra-and-nagar-haveli-and-daman-and-diu','Dadra, Daman and Diu','dnh-daman-diu','Tribal, coastal and Portuguese-influenced traditions with seafood, yam, rice and spices.')
) as v(state_slug,name,slug,description)
join public.states s on s.slug=v.state_slug
on conflict (slug) do update
set state_id=excluded.state_id,name=excluded.name,description=excluded.description,is_active=true;

with recipe_data as (
  select * from jsonb_to_recordset($catalog$[
    {
      "slug":"malwa-bhutte-ka-kees",
      "name":"Malwa Bhutte ka Kees",
      "description":"A Malwa and Indore speciality of grated maize cooked with ghee, milk and gentle spices. This home-style guide records one practical stovetop method; local proportions and garnishes vary.",
      "state":"madhya-pradesh","cuisine":"malwa","foodType":"vegetarian","mealTypes":["breakfast","snack"],
      "servings":4,"prep":15,"cook":25,"difficulty":"easy",
      "sourceName":"Incredible India, Malwa cuisine of Madhya Pradesh — dish context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.incredibleindia.gov.in/en/madhya-pradesh/indore/malwa-cuisine-of-madhya-pradesh",
      "ingredients":[
        {"name":"Fresh sweet corn kernels","category":"vegetables","quantity":500,"unit":"g"},
        {"name":"Milk","category":"dairy","quantity":180,"unit":"ml"},
        {"name":"Ghee","category":"oils","quantity":25,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":8,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":10,"unit":"g"},
        {"name":"Cumin seeds","category":"spices","quantity":4,"unit":"g"},
        {"name":"Turmeric","category":"spices","quantity":2,"unit":"g"},
        {"name":"Salt","category":"other","quantity":5,"unit":"g"},
        {"name":"Coriander leaves","category":"herbs","quantity":12,"unit":"g"},
        {"name":"Lemon juice","category":"other","quantity":15,"unit":"ml"}
      ],
      "steps":[
        "Grate the corn kernels coarsely. If using a mixer, pulse briefly so the texture remains grainy.",
        "Heat ghee in a heavy pan. Add cumin, ginger and green chilli; stir until fragrant.",
        "Add the grated corn, turmeric and salt. Cook for 5–7 minutes, stirring so it does not catch.",
        "Pour in the milk and simmer gently until the corn is tender and the mixture thickens.",
        "Finish with coriander and lemon juice. Serve hot; add sev only as an optional serving garnish."
      ]
    },
    {
      "slug":"andaman-coconut-fish-curry",
      "name":"Andaman Coconut Fish Curry",
      "description":"A coastal island-style fish curry with locally caught fish and a coconut-rich gravy, served with steamed rice. Fish species and spice balance vary by island and household.",
      "state":"andaman-and-nicobar-islands","cuisine":"andaman-islands","foodType":"non_vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":20,"cook":25,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Andaman and Nicobar Islands food context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Firm fish pieces","category":"seafood","quantity":650,"unit":"g"},
        {"name":"Coconut milk","category":"dairy-alternatives","quantity":400,"unit":"ml"},
        {"name":"Onion","category":"vegetables","quantity":120,"unit":"g"},
        {"name":"Tomato","category":"vegetables","quantity":120,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":8,"unit":"g"},
        {"name":"Turmeric","category":"spices","quantity":3,"unit":"g"},
        {"name":"Curry leaves","category":"herbs","quantity":4,"unit":"g"},
        {"name":"Tamarind pulp","category":"spices","quantity":20,"unit":"g"},
        {"name":"Coconut oil","category":"oils","quantity":20,"unit":"ml"},
        {"name":"Salt","category":"other","quantity":6,"unit":"g"}
      ],
      "steps":[
        "Pat the fish dry and season lightly with salt and turmeric. Keep chilled while preparing the gravy.",
        "Heat coconut oil. Soften the onion, ginger, garlic and green chilli; add tomato and cook until pulpy.",
        "Add coconut milk, tamarind and curry leaves. Simmer gently for 5 minutes; do not boil hard.",
        "Slide in the fish and cook gently until just opaque and flaky. Adjust salt and sourness to taste.",
        "Rest for a few minutes before serving with steamed rice."
      ]
    },
    {
      "slug":"chandigarh-naan-with-chana",
      "name":"Chandigarh Naan with Chana",
      "description":"Tandoor-style naan served with spiced chickpeas and a mint-tamarind chutney. This is a home-oven and stovetop adaptation of the street-side combination described in the regional reference.",
      "state":"chandigarh","cuisine":"chandigarh","foodType":"vegetarian","mealTypes":["breakfast","lunch"],
      "servings":4,"prep":25,"cook":40,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Chandigarh food context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"White chickpeas (dry)","category":"pulses","quantity":220,"unit":"g"},
        {"name":"Wheat flour","category":"grains","quantity":350,"unit":"g"},
        {"name":"Plain yoghurt","category":"dairy","quantity":100,"unit":"g"},
        {"name":"Baking powder","category":"other","quantity":5,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":120,"unit":"g"},
        {"name":"Tomato","category":"vegetables","quantity":150,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Chana masala","category":"spices","quantity":18,"unit":"g"},
        {"name":"Mint leaves","category":"herbs","quantity":12,"unit":"g"},
        {"name":"Tamarind pulp","category":"spices","quantity":20,"unit":"g"},
        {"name":"Cooking oil","category":"oils","quantity":25,"unit":"ml"},
        {"name":"Salt","category":"other","quantity":9,"unit":"g"}
      ],
      "steps":[
        "Soak chickpeas overnight, then pressure-cook until tender.",
        "Cook onion, ginger and tomato in a little oil. Add chana masala and chickpeas with some cooking liquid; simmer until thick.",
        "Mix flour, yoghurt, baking powder, salt and enough water into a soft dough. Rest covered for 20 minutes.",
        "Divide and roll into naan shapes. Brush lightly with water and cook in a very hot oven or covered heavy pan until puffed and browned, turning as needed.",
        "Blend mint, tamarind, a little water and salt for a quick chutney. Serve naan with chana and chutney."
      ]
    },
    {
      "slug":"old-delhi-nalli-nihari",
      "name":"Old Delhi Nalli Nihari",
      "description":"A long-simmered mutton-shank stew associated with Old Delhi, traditionally eaten with naan or khamiri roti. This shortened home-style guide is not a substitute for specialist overnight nihari methods.",
      "state":"delhi","cuisine":"delhi","foodType":"non_vegetarian","mealTypes":["breakfast","lunch"],
      "servings":4,"prep":25,"cook":210,"difficulty":"hard",
      "sourceName":"Incredible India, Delhi food and cuisine — Old Delhi nihari context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.prod.incredibleindia.gov.in/content/incredible-india-v2/en/destinations/delhi/food-and-cuisine.html",
      "ingredients":[
        {"name":"Mutton shank pieces","category":"meat","quantity":800,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":180,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":25,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":20,"unit":"g"},
        {"name":"Fennel powder","category":"spices","quantity":7,"unit":"g"},
        {"name":"Coriander powder","category":"spices","quantity":10,"unit":"g"},
        {"name":"Kashmiri chilli powder","category":"spices","quantity":6,"unit":"g"},
        {"name":"Garam masala","category":"spices","quantity":4,"unit":"g"},
        {"name":"Whole wheat flour","category":"grains","quantity":25,"unit":"g"},
        {"name":"Ghee","category":"oils","quantity":35,"unit":"g"},
        {"name":"Bay leaves","category":"spices","quantity":2,"unit":"piece"},
        {"name":"Salt","category":"other","quantity":9,"unit":"g"},
        {"name":"Coriander leaves","category":"herbs","quantity":12,"unit":"g"}
      ],
      "steps":[
        "Rub the mutton with ginger, garlic, chilli, coriander, fennel and salt. Rest for at least 30 minutes.",
        "Heat ghee in a heavy pot and brown the onions. Add the marinated meat and sear on all sides.",
        "Add bay leaves and enough hot water to cover. Cover and cook at a very gentle simmer until the shank is tender, topping up water as needed.",
        "Mix wheat flour with cold water until smooth. Stir a little hot gravy into it, then add it gradually to the pot while stirring.",
        "Simmer until the broth turns glossy and lightly thickened. Finish with garam masala and coriander; serve with naan or khamiri roti."
      ]
    },
    {
      "slug":"haryanvi-bajra-roti-bathua-raita",
      "name":"Haryanvi Bajra Roti with Bathua Raita",
      "description":"A winter-leaning Haryanvi home plate pairing millet flatbread with a cooling bathua-yoghurt side. Bathua availability is seasonal and varies by locality.",
      "state":"haryana","cuisine":"haryanvi","foodType":"vegetarian","mealTypes":["breakfast","lunch"],
      "servings":4,"prep":20,"cook":25,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Haryana cuisine context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Bajra flour","category":"grains","quantity":300,"unit":"g"},
        {"name":"Warm water","category":"other","quantity":220,"unit":"ml"},
        {"name":"Ghee","category":"oils","quantity":25,"unit":"g"},
        {"name":"Bathua leaves","category":"vegetables","quantity":120,"unit":"g"},
        {"name":"Plain yoghurt","category":"dairy","quantity":300,"unit":"g"},
        {"name":"Roasted cumin powder","category":"spices","quantity":3,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":5,"unit":"g"},
        {"name":"Salt","category":"other","quantity":8,"unit":"g"}
      ],
      "steps":[
        "Wash bathua thoroughly and blanch until tender. Cool, drain well and chop finely.",
        "Whisk yoghurt with roasted cumin, chopped chilli and salt. Fold in bathua and chill briefly.",
        "Add warm water gradually to bajra flour and knead into a soft dough. Keep covered so it does not dry out.",
        "Pat small portions into flat rotis between damp palms or sheets. Cook on a hot tawa, turning carefully until cooked through.",
        "Brush with a little ghee and serve with bathua raita. Bajra dough cracks easily; use warm water and shape gently."
      ]
    },
    {
      "slug":"ladakhi-paba-tangtur",
      "name":"Ladakhi Paba with Tangtur",
      "description":"A home-style interpretation of barley paba served with a buttermilk-based vegetable curry called tangtur. The shaping and texture of paba vary locally and need review by a Ladakhi cook.",
      "state":"ladakh","cuisine":"ladakhi","foodType":"vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":25,"cook":35,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Ladakh Paba and Tangtur context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Barley flour","category":"grains","quantity":250,"unit":"g"},
        {"name":"Plain yoghurt","category":"dairy","quantity":300,"unit":"g"},
        {"name":"Water","category":"other","quantity":500,"unit":"ml"},
        {"name":"Potato","category":"vegetables","quantity":150,"unit":"g"},
        {"name":"Turnip","category":"vegetables","quantity":120,"unit":"g"},
        {"name":"Spinach","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":80,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":10,"unit":"g"},
        {"name":"Cumin seeds","category":"spices","quantity":4,"unit":"g"},
        {"name":"Ghee","category":"oils","quantity":15,"unit":"g"},
        {"name":"Salt","category":"other","quantity":7,"unit":"g"}
      ],
      "steps":[
        "Mix barley flour with water and a pinch of salt to make a firm, pliable dough. Rest covered for 10 minutes.",
        "Shape the dough into small, flat discs. Steam or simmer gently until cooked through; keep warm.",
        "Heat ghee and cumin in a pot. Soften onion and ginger, then add diced potato and turnip.",
        "Add water and simmer until the vegetables are tender. Lower the heat.",
        "Whisk yoghurt with a little warm cooking liquid, then stir it into the pot without boiling hard. Add spinach and salt; warm through and serve with paba."
      ]
    },
    {
      "slug":"awadhi-mutton-dum-biryani",
      "name":"Awadhi Mutton Dum Biryani",
      "description":"A Lucknow-style layered rice preparation with marinated mutton and aromatic spices, sealed and finished on low heat. Spice and layering traditions differ between households.",
      "state":"uttar-pradesh","cuisine":"awadhi","foodType":"non_vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":35,"cook":75,"difficulty":"hard",
      "sourceName":"Incredible India, Uttar Pradesh culinary journey and NITI Aayog, Divya Bharat — Awadhi dum biryani context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.incredibleindia.gov.in/en/destinations/uttar-pradesh",
      "ingredients":[
        {"name":"Basmati rice","category":"grains","quantity":350,"unit":"g"},
        {"name":"Mutton pieces","category":"meat","quantity":600,"unit":"g"},
        {"name":"Plain yoghurt","category":"dairy","quantity":150,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":220,"unit":"g"},
        {"name":"Ginger garlic paste","category":"vegetables","quantity":30,"unit":"g"},
        {"name":"Ghee","category":"oils","quantity":45,"unit":"g"},
        {"name":"Saffron","category":"spices","quantity":0.2,"unit":"g"},
        {"name":"Whole garam masala","category":"spices","quantity":10,"unit":"g"},
        {"name":"Mint leaves","category":"herbs","quantity":15,"unit":"g"},
        {"name":"Coriander leaves","category":"herbs","quantity":15,"unit":"g"},
        {"name":"Salt","category":"other","quantity":10,"unit":"g"}
      ],
      "steps":[
        "Marinate mutton with yoghurt, ginger-garlic paste, salt and part of the whole spices for at least 30 minutes.",
        "Soak rice for 20 minutes. Parboil in salted water with the remaining whole spices until the grains are about three-quarters cooked; drain.",
        "Brown sliced onions in ghee. Remove some for layering; cook the marinated mutton in the same pot until partly tender.",
        "Layer the parboiled rice over the mutton. Add browned onions, mint, coriander, saffron mixed with a spoon of warm water and remaining ghee.",
        "Seal the pot tightly and cook on very low heat until the mutton is tender and the rice is cooked. Rest before opening and gently fluff the layers."
      ]
    },
    {
      "slug":"uttarakhand-chainsoo",
      "name":"Garhwali Chainsoo",
      "description":"A robust Garhwali preparation built around roasted black gram, ground and simmered into a thick dal. Household tempering and the grind texture vary by area.",
      "state":"uttarakhand","cuisine":"garhwal","foodType":"vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":10,"cook":35,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Uttarakhand cuisine context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Whole black gram (urad)","category":"pulses","quantity":220,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":15,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":10,"unit":"g"},
        {"name":"Cumin seeds","category":"spices","quantity":4,"unit":"g"},
        {"name":"Coriander powder","category":"spices","quantity":7,"unit":"g"},
        {"name":"Red chilli powder","category":"spices","quantity":4,"unit":"g"},
        {"name":"Asafoetida","category":"spices","quantity":1,"unit":"g"},
        {"name":"Ghee","category":"oils","quantity":25,"unit":"g"},
        {"name":"Salt","category":"other","quantity":7,"unit":"g"},
        {"name":"Coriander leaves","category":"herbs","quantity":10,"unit":"g"}
      ],
      "steps":[
        "Dry-roast the black gram on low heat, stirring until aromatic. Cool and grind coarsely.",
        "Heat ghee; add cumin and asafoetida, then onion, ginger and garlic. Cook until softened.",
        "Add the ground black gram, coriander powder, chilli and salt. Stir for 2 minutes.",
        "Add hot water gradually while stirring to prevent lumps. Simmer until the dal is fully cooked and thick, adding water as needed.",
        "Finish with coriander. Serve hot with rice or mandua/bajra roti."
      ]
    },
    {
      "slug":"arunachal-monpa-zan",
      "name":"Monpa Zan Millet Porridge",
      "description":"A Monpa millet-based porridge associated with Arunachal Pradesh, commonly eaten alongside a meat or vegetable stew. This vegetarian serving guide is an adapted home version.",
      "state":"arunachal-pradesh","cuisine":"arunachali-monpa","foodType":"vegetarian","mealTypes":["breakfast","lunch"],
      "servings":4,"prep":10,"cook":25,"difficulty":"easy",
      "sourceName":"NITI Aayog, Divya Bharat — Arunachal Pradesh and Monpa Zan context; ThaliNest vegetarian home-style adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Finger millet flour","category":"grains","quantity":180,"unit":"g"},
        {"name":"Water","category":"other","quantity":900,"unit":"ml"},
        {"name":"Carrot","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Turnip","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Spinach","category":"vegetables","quantity":80,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":70,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":10,"unit":"g"},
        {"name":"Salt","category":"other","quantity":6,"unit":"g"}
      ],
      "steps":[
        "Whisk millet flour with 250 ml of cool water to make a smooth slurry.",
        "Bring the remaining water to a simmer in a heavy pot. Add diced carrot, turnip, onion and ginger; cook until nearly tender.",
        "Lower the heat and slowly whisk in the millet slurry to avoid lumps.",
        "Cook gently, stirring often, until the porridge thickens and the millet is fully cooked. Add water if a looser consistency is preferred.",
        "Fold in spinach and salt; cook until wilted. Serve as a warm porridge with a vegetable stew or side dish."
      ]
    },
    {
      "slug":"manipur-vegetarian-eromba",
      "name":"Manipuri Vegetable Eromba",
      "description":"A chilli-forward mash of boiled vegetables and potato. This explicitly vegetarian version omits ngari (fermented fish); other common Eromba versions may include it, and local vegetable combinations vary.",
      "state":"manipur","cuisine":"manipuri","foodType":"vegetarian","mealTypes":["lunch","dinner","snack"],
      "servings":4,"prep":15,"cook":25,"difficulty":"easy",
      "sourceName":"Kamjong District Administration, Culinary Delights; Indian Journal of Home Science regional food documentation — Eromba variants; ThaliNest vegetarian home-style adaptation; local review pending",
      "sourceUrl":"https://kamjong.nic.in/culinary-delights/",
      "ingredients":[
        {"name":"Potato","category":"vegetables","quantity":300,"unit":"g"},
        {"name":"Colocasia","category":"vegetables","quantity":200,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":60,"unit":"g"},
        {"name":"Chinese chives","category":"herbs","quantity":15,"unit":"g"},
        {"name":"Coriander leaves","category":"herbs","quantity":12,"unit":"g"},
        {"name":"Salt","category":"other","quantity":6,"unit":"g"},
        {"name":"Lemon juice","category":"other","quantity":10,"unit":"ml"}
      ],
      "steps":[
        "Wash and boil the potato and colocasia until completely tender. Drain, reserving a little cooking water.",
        "Roast green chillies briefly on a dry pan until blistered. Adjust the number to your heat preference.",
        "Mash the hot vegetables coarsely with the roasted chillies and salt. Add a spoon of cooking water if needed.",
        "Fold in finely chopped onion, chives and coriander. Add lemon juice to taste.",
        "Serve warm as a side with rice. A locally familiar version may use ngari; this recipe is the vegetarian variant."
      ]
    },
    {
      "slug":"meghalaya-khasi-jadoh",
      "name":"Khasi Jadoh",
      "description":"A Khasi red-rice dish cooked with pork and aromatic seasonings. Rice types and the balance of broth, meat and spices vary among Khasi households.",
      "state":"meghalaya","cuisine":"khasi","foodType":"non_vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":20,"cook":55,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Meghalaya Jadoh context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Red rice","category":"grains","quantity":300,"unit":"g"},
        {"name":"Pork shoulder","category":"meat","quantity":400,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":15,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Black pepper","category":"spices","quantity":4,"unit":"g"},
        {"name":"Turmeric","category":"spices","quantity":2,"unit":"g"},
        {"name":"Bay leaf","category":"spices","quantity":1,"unit":"piece"},
        {"name":"Salt","category":"other","quantity":8,"unit":"g"},
        {"name":"Spring onion","category":"vegetables","quantity":20,"unit":"g"}
      ],
      "steps":[
        "Rinse red rice and soak for 20 minutes if the grain is very firm; drain.",
        "Cut pork into small pieces. Brown in a heavy pot until some fat renders, then add onion, ginger and garlic.",
        "Add turmeric, black pepper, bay leaf and salt. Cook until fragrant.",
        "Stir in the rice and add hot water or light stock to cover by about 2 cm. Bring to a boil.",
        "Cover and cook on low heat until the rice is tender and pork is fully cooked, adding hot water if required. Rest, then garnish with spring onion."
      ]
    },
    {
      "slug":"mizoram-vegetable-bai",
      "name":"Mizo Vegetable Bai",
      "description":"A gentle vegetable stew with fermented soybeans and local greens. Bai has variations that may include pork; this guide records a vegetarian version and should not be read as the only Mizo method.",
      "state":"mizoram","cuisine":"mizo","foodType":"vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":15,"cook":25,"difficulty":"easy",
      "sourceName":"NITI Aayog, Divya Bharat — Mizoram Bai context; ThaliNest vegetarian home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Cabbage","category":"vegetables","quantity":180,"unit":"g"},
        {"name":"Pumpkin","category":"vegetables","quantity":180,"unit":"g"},
        {"name":"Mustard greens","category":"vegetables","quantity":120,"unit":"g"},
        {"name":"Fermented soybeans","category":"pulses","quantity":35,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":6,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":10,"unit":"g"},
        {"name":"Water","category":"other","quantity":700,"unit":"ml"},
        {"name":"Salt","category":"other","quantity":5,"unit":"g"}
      ],
      "steps":[
        "Rinse and chop the vegetables into bite-sized pieces.",
        "Bring water to a simmer with ginger and green chilli.",
        "Add pumpkin and cabbage; cook until partly tender.",
        "Stir in fermented soybeans and mustard greens. Simmer gently until the vegetables soften and the broth takes on their flavour.",
        "Season lightly with salt and serve hot with rice. Fermented soybean saltiness varies, so taste before adding extra salt."
      ]
    },
    {
      "slug":"nagaland-axone-pork",
      "name":"Nagaland Axone Pork",
      "description":"A Nagaland pork preparation cooked with axone (fermented soybeans), a strongly flavoured ingredient used in several Naga food traditions. Fermentation intensity and added greens vary by community and household.",
      "state":"nagaland","cuisine":"naga","foodType":"non_vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":15,"cook":50,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Nagaland Axone Pork context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Pork shoulder","category":"meat","quantity":550,"unit":"g"},
        {"name":"Fermented soybeans (axone)","category":"pulses","quantity":75,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":10,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":15,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Tomato","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Mustard greens","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Salt","category":"other","quantity":3,"unit":"g"}
      ],
      "steps":[
        "Cut pork into small pieces. Rinse axone briefly only if it is exceptionally salty; its fermented aroma is a defining part of this dish.",
        "Cook pork in a covered pot with ginger, garlic and enough water to partly cover until tender.",
        "Add onion, tomato and green chillies; cook until softened.",
        "Stir in axone and simmer gently so it seasons the pork. Add a little water if the mixture becomes too dry.",
        "Add mustard greens near the end and cook until just tender. Taste before adding salt; serve hot with rice."
      ]
    },
    {
      "slug":"tripura-wahan-mosdeng",
      "name":"Tripuri Wahan Mosdeng",
      "description":"A spicy Tripura pork preparation with green chillies, onion and roasted spices, associated with feasts and special occasions. This is a home-style guide, not a claim of one universal tribal recipe.",
      "state":"tripura","cuisine":"tripuri","foodType":"non_vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":20,"cook":45,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Tripura Wahan Mosdeng context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Pork shoulder","category":"meat","quantity":500,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":14,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":15,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Cumin seeds","category":"spices","quantity":4,"unit":"g"},
        {"name":"Black pepper","category":"spices","quantity":3,"unit":"g"},
        {"name":"Salt","category":"other","quantity":7,"unit":"g"},
        {"name":"Coriander leaves","category":"herbs","quantity":10,"unit":"g"}
      ],
      "steps":[
        "Dry-roast cumin and black pepper briefly, then crush coarsely.",
        "Cook pork in a covered pot with a little water until tender; retain a small amount of cooking liquid.",
        "Add ginger, garlic and onion and cook until softened.",
        "Add crushed spices and chopped green chillies. Cook until the pork is well coated and the mixture is moist but not watery.",
        "Finish with coriander. Serve hot with rice; adjust chilli to taste."
      ]
    },
    {
      "slug":"lakshadweep-maas-riha",
      "name":"Lakshadweep Maas Riha",
      "description":"A creamy tuna curry made with coconut and local spices, reflecting the islands’ maritime food culture. The exact spice mix and fish cuts vary by island and family.",
      "state":"lakshadweep","cuisine":"lakshadweep","foodType":"non_vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":20,"cook":25,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Lakshadweep Maas Riha context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Tuna","category":"seafood","quantity":600,"unit":"g"},
        {"name":"Coconut milk","category":"dairy-alternatives","quantity":400,"unit":"ml"},
        {"name":"Shallots","category":"vegetables","quantity":120,"unit":"g"},
        {"name":"Ginger","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":10,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":8,"unit":"g"},
        {"name":"Turmeric","category":"spices","quantity":3,"unit":"g"},
        {"name":"Curry leaves","category":"herbs","quantity":4,"unit":"g"},
        {"name":"Coconut oil","category":"oils","quantity":20,"unit":"ml"},
        {"name":"Salt","category":"other","quantity":6,"unit":"g"}
      ],
      "steps":[
        "Cut tuna into large chunks and season lightly with salt and turmeric.",
        "Heat coconut oil and soften sliced shallots, ginger, garlic and green chilli.",
        "Add coconut milk and curry leaves. Bring to a gentle simmer.",
        "Add tuna and cook gently until just done; avoid vigorous boiling so the fish holds its shape.",
        "Taste and adjust salt. Serve with rice or island-style rice crepes."
      ]
    },
    {
      "slug":"puducherry-kari-meen-varuval",
      "name":"Puducherry Kari Meen Varuval",
      "description":"A spicy, crisp fish fry using pearl spot or pomfret, associated with coastal Puducherry cooking. Fish size and spice blends vary; this guide uses a shallow-fry home method.",
      "state":"puducherry","cuisine":"puducherry","foodType":"non_vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":20,"cook":15,"difficulty":"easy",
      "sourceName":"NITI Aayog, Divya Bharat — Puducherry Kari Meen Varuval context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Pearl spot or pomfret","category":"seafood","quantity":600,"unit":"g"},
        {"name":"Red chilli powder","category":"spices","quantity":8,"unit":"g"},
        {"name":"Turmeric","category":"spices","quantity":3,"unit":"g"},
        {"name":"Black pepper","category":"spices","quantity":3,"unit":"g"},
        {"name":"Ginger garlic paste","category":"vegetables","quantity":18,"unit":"g"},
        {"name":"Lemon juice","category":"other","quantity":20,"unit":"ml"},
        {"name":"Rice flour","category":"grains","quantity":20,"unit":"g"},
        {"name":"Curry leaves","category":"herbs","quantity":5,"unit":"g"},
        {"name":"Cooking oil","category":"oils","quantity":50,"unit":"ml"},
        {"name":"Salt","category":"other","quantity":7,"unit":"g"}
      ],
      "steps":[
        "Clean and pat the fish dry. Make shallow slits in larger pieces so the marinade can coat evenly.",
        "Mix chilli, turmeric, pepper, ginger-garlic paste, lemon juice, rice flour and salt into a thick paste.",
        "Coat the fish and rest under refrigeration for 15–20 minutes.",
        "Heat a shallow layer of oil in a pan. Add curry leaves, then fry the fish in batches until cooked through and crisp on both sides.",
        "Drain briefly and serve hot with rice, rasam or a simple salad."
      ]
    },
    {
      "slug":"lakshadweep-kilanji",
      "name":"Lakshadweep Kilanji",
      "description":"A delicate, thin rice-and-egg crepe from Lakshadweep, traditionally paired with coconut milk sweetened with local coconut jaggery. It is associated with celebratory and family meals; shape and accompaniments vary.",
      "state":"lakshadweep","cuisine":"lakshadweep","foodType":"egg","mealTypes":["breakfast","snack"],
      "servings":4,"prep":20,"cook":20,"difficulty":"medium",
      "sourceName":"Central Plantation Crops Research Institute / Coconut Development Board, Coconut Enterprises in Lakshadweep — Kilanji and coconut-jaggery pairing; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://cpcri.gov.in/filemgr/webfs/publication/Coconut_Enterprises_in_Lakshadweep.pdf",
      "ingredients":[
        {"name":"Raw rice","category":"grains","quantity":180,"unit":"g"},
        {"name":"Egg","category":"eggs","quantity":100,"unit":"g"},
        {"name":"Coconut milk","category":"dairy-alternatives","quantity":350,"unit":"ml"},
        {"name":"Coconut jaggery","category":"sweeteners","quantity":45,"unit":"g"},
        {"name":"Cardamom powder","category":"spices","quantity":1,"unit":"g"},
        {"name":"Salt","category":"other","quantity":2,"unit":"g"},
        {"name":"Coconut oil","category":"oils","quantity":10,"unit":"ml"}
      ],
      "steps":[
        "Rinse raw rice and soak for 4–6 hours. Drain well.",
        "Grind the rice with a little water into a very smooth, pourable batter. Beat the eggs and mix them into the batter with a pinch of salt.",
        "Warm coconut milk with coconut jaggery and cardamom until the jaggery dissolves. Keep warm; do not reduce it too far.",
        "Lightly grease a small non-stick or well-seasoned pan. Pour a thin layer of batter and swirl to coat.",
        "Cook gently until set and the edges release. Fold or roll carefully and repeat with the remaining batter.",
        "Serve the thin crepes with the warm coconut-jaggery milk."
      ]
    },
    {
      "slug":"dnh-suran-bhaji",
      "name":"Dadra & Nagar Haveli Suran Bhaji",
      "description":"A spicy yam preparation referenced in the food traditions of Dadra and Nagar Haveli. This version is a dry home-style sabzi; local spice mixes and accompaniments vary.",
      "state":"dadra-and-nagar-haveli-and-daman-and-diu","cuisine":"dnh-daman-diu","foodType":"vegetarian","mealTypes":["lunch","dinner"],
      "servings":4,"prep":20,"cook":25,"difficulty":"medium",
      "sourceName":"NITI Aayog, Divya Bharat — Dadra and Nagar Haveli Suran Bhaji context; ThaliNest home-style method adaptation; local review pending",
      "sourceUrl":"https://www.niti.gov.in/node/2250",
      "ingredients":[
        {"name":"Elephant foot yam (suran)","category":"vegetables","quantity":500,"unit":"g"},
        {"name":"Onion","category":"vegetables","quantity":100,"unit":"g"},
        {"name":"Garlic","category":"vegetables","quantity":12,"unit":"g"},
        {"name":"Green chilli","category":"vegetables","quantity":6,"unit":"g"},
        {"name":"Mustard seeds","category":"spices","quantity":3,"unit":"g"},
        {"name":"Cumin seeds","category":"spices","quantity":3,"unit":"g"},
        {"name":"Turmeric","category":"spices","quantity":2,"unit":"g"},
        {"name":"Red chilli powder","category":"spices","quantity":4,"unit":"g"},
        {"name":"Tamarind pulp","category":"spices","quantity":15,"unit":"g"},
        {"name":"Cooking oil","category":"oils","quantity":25,"unit":"ml"},
        {"name":"Salt","category":"other","quantity":7,"unit":"g"},
        {"name":"Coriander leaves","category":"herbs","quantity":10,"unit":"g"}
      ],
      "steps":[
        "Peel and cube the yam while wearing gloves if it irritates your skin. Rinse well and parboil until just tender; drain.",
        "Heat oil and crackle mustard and cumin. Add onion, garlic and green chilli; cook until soft.",
        "Add turmeric, chilli powder and yam. Toss gently to coat.",
        "Add tamarind pulp, salt and a splash of water. Cover and cook until the yam is fully tender and the masala clings to it.",
        "Finish with coriander. Serve hot with rice or flatbread."
      ]
    }
  ]$catalog$::jsonb) as x(
    slug text,name text,description text,state text,cuisine text,"foodType" text,"mealTypes" text[],
    servings integer,prep integer,cook integer,difficulty text,"sourceName" text,"sourceUrl" text,
    ingredients jsonb,steps jsonb
  )
),
upserted as (
  insert into public.recipes(
    slug,name,description,region_id,state_id,cuisine_id,food_type,meal_types,
    categories,image_url,servings,prep_minutes,cook_minutes,difficulty,
    source_name,source_url,is_featured,is_published
  )
  select d.slug,d.name,d.description,s.region_id,s.id,c.id,d."foodType",d."mealTypes",
    array['home_style_guide','regional_food','editorial_review_pending']::text[],
    null,d.servings,d.prep,d.cook,d.difficulty,d."sourceName",d."sourceUrl",false,true
  from recipe_data d
  join public.states s on s.slug=d.state and s.is_active
  left join public.cuisines c on c.slug=d.cuisine and c.state_id=s.id and c.is_active
  on conflict (slug) do update set
    name=excluded.name,description=excluded.description,region_id=excluded.region_id,
    state_id=excluded.state_id,cuisine_id=excluded.cuisine_id,food_type=excluded.food_type,
    meal_types=excluded.meal_types,categories=excluded.categories,servings=excluded.servings,
    prep_minutes=excluded.prep_minutes,cook_minutes=excluded.cook_minutes,difficulty=excluded.difficulty,
    source_name=excluded.source_name,source_url=excluded.source_url,is_published=true,updated_at=now()
  returning id,slug
),
ingredient_source as (
  select u.id as recipe_id,j.value->>'name' as ingredient_name,
    coalesce(j.value->>'category','other') as category,
    coalesce(j.value->>'unit','g') as unit,
    (j.value->>'quantity')::numeric as quantity,
    coalesce(nullif(j.value->>'note',''),
      'ThaliNest home-style starting quantity; adjust for local ingredients and household taste. Local cook review pending.') as note,
    j.ordinality::integer as sort_order
  from upserted u join recipe_data d on d.slug=u.slug
  cross join lateral jsonb_array_elements(d.ingredients) with ordinality as j(value,ordinality)
),
inserted_ingredients as (
  insert into public.ingredients(name,category,default_unit)
  select ingredient_name,min(category),min(unit) from ingredient_source group by ingredient_name
  on conflict (name) do update set category=excluded.category,default_unit=excluded.default_unit
  returning id,name
),
ingredient_links as (
  insert into public.recipe_ingredients(recipe_id,ingredient_id,quantity,unit,quantity_note,sort_order)
  select src.recipe_id,ing.id,src.quantity,src.unit,src.note,src.sort_order
  from ingredient_source src join inserted_ingredients ing on ing.name=src.ingredient_name
  on conflict (recipe_id,ingredient_id,sort_order) do update
    set quantity=excluded.quantity,unit=excluded.unit,quantity_note=excluded.quantity_note
  returning recipe_id
),
step_source as (
  select u.id as recipe_id,j.ordinality::integer as step_number,j.value #>> '{}' as instruction
  from upserted u join recipe_data d on d.slug=u.slug
  cross join lateral jsonb_array_elements(d.steps) with ordinality as j(value,ordinality)
),
step_links as (
  insert into public.recipe_steps(recipe_id,step_number,instruction)
  select recipe_id,step_number,instruction from step_source
  on conflict (recipe_id,step_number) do update set instruction=excluded.instruction
  returning recipe_id
)
select
  (select count(*) from upserted) as recipes_upserted,
  (select count(distinct recipe_id) from ingredient_links) as recipes_with_ingredients,
  (select count(distinct recipe_id) from step_links) as recipes_with_steps;

commit;
