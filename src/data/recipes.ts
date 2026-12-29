export type FoodType = "vegetarian" | "egg" | "non_vegetarian";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type RecipeMealRole = "main" | "complete" | "staple" | "side";

export interface RecipeIngredientAmount {
  ingredientId?: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  region: string;
  state: string;
  cuisine: string;
  foodType: FoodType;
  mealTypes: MealType[];
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  imageUrl: string;
  mealRole?: RecipeMealRole;
  isPlannerComponent?: boolean;
  sourceName?: string;
  sourceUrl?: string;
  editorialStatus?: "review_pending";
  tags: string[];
  ingredients: string[];
  ingredientAmounts?: RecipeIngredientAmount[];
  steps: string[];
}

export const demoRecipes: Recipe[] = [
  {
    id: "bisi-bele-bath", name: "Bisi Bele Bath", mealRole: "complete",
    description: "A comforting Karnataka rice, lentil and vegetable dish with a fragrant spice blend.",
    region: "South Indian", state: "Karnataka", cuisine: "Karnataka", foodType: "vegetarian",
    mealTypes: ["lunch"], prepMinutes: 15, cookMinutes: 35, servings: 4,
    imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85",
    tags: ["comfort food", "one pot", "regional favourite"],
    ingredients: ["Rice", "Toor dal", "Carrot", "Beans", "Tamarind", "Bisi bele bath powder"],
    ingredientAmounts: [
      { name: "Rice", category: "grains", quantity: 200, unit: "g" },
      { name: "Toor dal", category: "pulses", quantity: 80, unit: "g" },
      { name: "Carrot", category: "vegetables", quantity: 100, unit: "g" },
      { name: "Beans", category: "vegetables", quantity: 80, unit: "g" },
      { name: "Tamarind", category: "spices", quantity: 15, unit: "g" },
      { name: "Bisi bele bath powder", category: "spices", quantity: 25, unit: "g" }
    ],
    steps: ["Wash and cook rice and dal until soft.", "Cook vegetables with tamarind and spice powder.", "Combine rice and dal, then simmer until creamy.", "Finish with a tempering and serve hot."]
  },
  {
    id: "mysore-masala-dosa", name: "Mysore Masala Dosa",
    description: "Crisp dosa with a gently spiced potato filling and red chutney.",
    region: "South Indian", state: "Karnataka", cuisine: "Mysorean", foodType: "vegetarian",
    mealTypes: ["breakfast"], prepMinutes: 10, cookMinutes: 20, servings: 2,
    imageUrl: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85",
    tags: ["breakfast", "crispy", "popular"],
    ingredients: ["Dosa batter", "Potatoes", "Onion", "Green chilli", "Red chutney", "Curry leaves"],
    ingredientAmounts: [
      { name: "Dosa batter", category: "batter", quantity: 400, unit: "g" },
      { name: "Potatoes", category: "vegetables", quantity: 250, unit: "g" },
      { name: "Onion", category: "vegetables", quantity: 60, unit: "g" },
      { name: "Green chilli", category: "vegetables", quantity: 5, unit: "g" },
      { name: "Red chutney", category: "condiments", quantity: 30, unit: "g" },
      { name: "Curry leaves", category: "herbs", quantity: 3, unit: "g" }
    ],
    steps: ["Prepare the potato masala.", "Spread dosa batter thinly on a hot pan.", "Apply red chutney and add potato masala.", "Fold and serve with sambar and chutney."]
  },
  {
    id: "hyderabadi-veg-biryani", name: "Hyderabadi Veg Dum Biryani", mealRole: "complete",
    description: "Layered fragrant rice, vegetables, herbs and warming whole spices.",
    region: "South Indian", state: "Telangana", cuisine: "Hyderabadi", foodType: "vegetarian",
    mealTypes: ["lunch", "dinner"], prepMinutes: 25, cookMinutes: 40, servings: 4,
    imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=85",
    tags: ["special meal", "rice", "aromatic"],
    ingredients: ["Basmati rice", "Mixed vegetables", "Onion", "Yoghurt", "Mint", "Biryani masala"],
    ingredientAmounts: [
      { name: "Basmati rice", category: "grains", quantity: 300, unit: "g" },
      { name: "Mixed vegetables", category: "vegetables", quantity: 300, unit: "g" },
      { name: "Onion", category: "vegetables", quantity: 150, unit: "g" },
      { name: "Yoghurt", category: "dairy", quantity: 100, unit: "g" },
      { name: "Mint", category: "herbs", quantity: 10, unit: "g" },
      { name: "Biryani masala", category: "spices", quantity: 20, unit: "g" }
    ],
    steps: ["Parboil rice with whole spices.", "Prepare the vegetable masala.", "Layer rice, vegetables, herbs and fried onions.", "Seal and cook on low heat until fragrant."]
  },
  {
    id: "ven-pongal", name: "Ven Pongal",
    description: "Soft rice and moong dal seasoned with pepper, cumin, ginger and cashews.",
    region: "South Indian", state: "Tamil Nadu", cuisine: "Tamil", foodType: "vegetarian",
    mealTypes: ["breakfast"], prepMinutes: 5, cookMinutes: 25, servings: 3,
    imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=85",
    tags: ["breakfast", "comfort food"],
    ingredients: ["Rice", "Moong dal", "Black pepper", "Cumin", "Ginger", "Cashews", "Ghee"],
    ingredientAmounts: [
      { name: "Rice", category: "grains", quantity: 180, unit: "g" },
      { name: "Moong dal", category: "pulses", quantity: 80, unit: "g" },
      { name: "Black pepper", category: "spices", quantity: 3, unit: "g" },
      { name: "Cumin", category: "spices", quantity: 3, unit: "g" },
      { name: "Ginger", category: "vegetables", quantity: 10, unit: "g" },
      { name: "Cashews", category: "nuts", quantity: 20, unit: "g" },
      { name: "Ghee", category: "dairy", quantity: 30, unit: "g" }
    ],
    steps: ["Roast moong dal lightly.", "Cook rice and dal together until soft.", "Prepare a ghee tempering with pepper, cumin, ginger and cashews.", "Mix and serve warm."]
  },
  {
    id: "chettinad-chicken", name: "Chettinad Chicken", mealRole: "main",
    description: "A bold Tamil Nadu chicken curry with roasted spices and curry leaves.",
    region: "South Indian", state: "Tamil Nadu", cuisine: "Chettinad", foodType: "non_vegetarian",
    mealTypes: ["lunch", "dinner"], prepMinutes: 20, cookMinutes: 35, servings: 4,
    imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85",
    tags: ["spicy", "regional classic"],
    ingredients: ["Chicken", "Onion", "Tomato", "Curry leaves", "Fennel seeds", "Black pepper"],
    ingredientAmounts: [
      { name: "Chicken", category: "meat", quantity: 700, unit: "g" },
      { name: "Onion", category: "vegetables", quantity: 150, unit: "g" },
      { name: "Tomato", category: "vegetables", quantity: 150, unit: "g" },
      { name: "Curry leaves", category: "herbs", quantity: 4, unit: "g" },
      { name: "Fennel seeds", category: "spices", quantity: 6, unit: "g" },
      { name: "Black pepper", category: "spices", quantity: 5, unit: "g" }
    ],
    steps: ["Roast and grind the whole spices.", "Sauté onion, tomato and curry leaves.", "Add chicken and the spice mixture.", "Cook until the chicken is tender and the gravy thickens."]
  },
  {
    id: "punjabi-chole", name: "Punjabi Chole", mealRole: "main",
    description: "Slow-simmered chickpeas in a tangy, deeply spiced North Indian gravy.",
    region: "North Indian", state: "Punjab", cuisine: "Punjabi", foodType: "vegetarian",
    mealTypes: ["lunch", "dinner"], prepMinutes: 15, cookMinutes: 45, servings: 4,
    imageUrl: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=900&q=85",
    tags: ["protein", "homestyle"],
    ingredients: ["Chickpeas (dry)", "Onion", "Tomato", "Ginger", "Chole masala", "Coriander leaves"],
    ingredientAmounts: [
      { name: "Chickpeas (dry)", category: "pulses", quantity: 250, unit: "g" },
      { name: "Onion", category: "vegetables", quantity: 150, unit: "g" },
      { name: "Tomato", category: "vegetables", quantity: 150, unit: "g" },
      { name: "Ginger", category: "vegetables", quantity: 15, unit: "g" },
      { name: "Chole masala", category: "spices", quantity: 20, unit: "g" },
      { name: "Coriander leaves", category: "herbs", quantity: 10, unit: "g" }
    ],
    steps: ["Soak chickpeas and cook until tender.", "Prepare an onion, tomato and spice masala.", "Add chickpeas and simmer to blend flavours.", "Finish with coriander and serve."]
  }  ,
  {
    id: "planner-steamed-rice", name: "Steamed Rice", description: "Plain steamed rice for a complete lunch or dinner plate.",
    region: "South Indian", state: "", cuisine: "Everyday", foodType: "vegetarian", mealTypes: ["lunch", "dinner"],
    prepMinutes: 5, cookMinutes: 20, servings: 4, imageUrl: "", mealRole: "staple", isPlannerComponent: true,
    tags: [], ingredients: ["Raw rice"], ingredientAmounts: [{ name: "Raw rice", category: "grains", quantity: 300, unit: "g" }],
    steps: ["Rinse the rice until the water runs mostly clear.", "Add fresh water and cook until tender.", "Rest covered for five minutes, fluff and serve."]
  },
  {
    id: "planner-whole-wheat-chapati", name: "Whole Wheat Chapati", description: "Soft whole-wheat chapatis to serve with a curry and vegetable side.",
    region: "North Indian", state: "", cuisine: "Everyday", foodType: "vegetarian", mealTypes: ["lunch", "dinner"],
    prepMinutes: 20, cookMinutes: 15, servings: 4, imageUrl: "", mealRole: "staple", isPlannerComponent: true,
    tags: [], ingredients: ["Whole wheat flour", "Cooking oil", "Salt"],
    ingredientAmounts: [{ name: "Whole wheat flour", category: "grains", quantity: 300, unit: "g" }, { name: "Cooking oil", category: "oils", quantity: 10, unit: "ml" }, { name: "Salt", category: "other", quantity: 4, unit: "g" }],
    steps: ["Mix flour and salt; add water gradually and knead into a soft dough.", "Rest for 15 minutes and divide into eight balls.", "Roll thinly and cook on a hot tawa, turning until cooked on both sides."]
  },
  {
    id: "planner-seasonal-vegetable-poriyal", name: "Seasonal Vegetable Poriyal", description: "Beans and carrot poriyal with coconut as the vegetable side.",
    region: "South Indian", state: "", cuisine: "Everyday", foodType: "vegetarian", mealTypes: ["lunch", "dinner"],
    prepMinutes: 10, cookMinutes: 15, servings: 4, imageUrl: "", mealRole: "side", isPlannerComponent: true,
    tags: [], ingredients: ["Beans", "Carrot", "Fresh coconut", "Mustard seeds", "Curry leaves", "Cooking oil", "Salt"],
    ingredientAmounts: [{ name: "Beans", category: "vegetables", quantity: 180, unit: "g" }, { name: "Carrot", category: "vegetables", quantity: 180, unit: "g" }, { name: "Fresh coconut", category: "other", quantity: 25, unit: "g" }, { name: "Mustard seeds", category: "spices", quantity: 3, unit: "g" }, { name: "Curry leaves", category: "herbs", quantity: 3, unit: "g" }, { name: "Cooking oil", category: "oils", quantity: 15, unit: "ml" }, { name: "Salt", category: "other", quantity: 4, unit: "g" }],
    steps: ["Wash and finely chop the beans and carrot.", "Temper mustard seeds and curry leaves in hot oil.", "Add vegetables, salt and a splash of water; cover and cook until just tender.", "Finish with fresh coconut."]
  },
  {
    id: "planner-seasonal-vegetable-sabzi", name: "Seasonal Vegetable Sabzi", description: "Carrot, potato and tomato sabzi as a North or Central Indian vegetable side.",
    region: "North Indian", state: "", cuisine: "Everyday", foodType: "vegetarian", mealTypes: ["lunch", "dinner"],
    prepMinutes: 10, cookMinutes: 20, servings: 4, imageUrl: "", mealRole: "side", isPlannerComponent: true,
    tags: [], ingredients: ["Carrot", "Potato", "Tomato", "Onion", "Cumin", "Turmeric", "Coriander leaves", "Cooking oil", "Salt"],
    ingredientAmounts: [{ name: "Carrot", category: "vegetables", quantity: 150, unit: "g" }, { name: "Potato", category: "vegetables", quantity: 180, unit: "g" }, { name: "Tomato", category: "vegetables", quantity: 100, unit: "g" }, { name: "Onion", category: "vegetables", quantity: 60, unit: "g" }, { name: "Cumin", category: "spices", quantity: 3, unit: "g" }, { name: "Turmeric", category: "spices", quantity: 2, unit: "g" }, { name: "Coriander leaves", category: "herbs", quantity: 8, unit: "g" }, { name: "Cooking oil", category: "oils", quantity: 18, unit: "ml" }, { name: "Salt", category: "other", quantity: 4, unit: "g" }],
    steps: ["Wash and cut the vegetables evenly.", "Temper cumin in oil and sauté onion.", "Add tomato, turmeric, salt and vegetables with a splash of water.", "Cover and cook until tender; finish with coriander leaves."]
  },
  {
    id: "planner-tomato-rasam", name: "Tomato Rasam", description: "Light pepper-and-cumin tomato rasam served beside rice and a main dish.",
    region: "South Indian", state: "", cuisine: "Everyday", foodType: "vegetarian", mealTypes: ["lunch", "dinner"],
    prepMinutes: 8, cookMinutes: 12, servings: 4, imageUrl: "", mealRole: "side", isPlannerComponent: true,
    tags: [], ingredients: ["Tomato", "Tamarind", "Cumin", "Black pepper", "Garlic", "Curry leaves", "Coriander leaves", "Cooking oil", "Salt"],
    ingredientAmounts: [{ name: "Tomato", category: "vegetables", quantity: 180, unit: "g" }, { name: "Tamarind", category: "spices", quantity: 10, unit: "g" }, { name: "Cumin", category: "spices", quantity: 3, unit: "g" }, { name: "Black pepper", category: "spices", quantity: 2, unit: "g" }, { name: "Garlic", category: "vegetables", quantity: 8, unit: "g" }, { name: "Curry leaves", category: "herbs", quantity: 3, unit: "g" }, { name: "Coriander leaves", category: "herbs", quantity: 8, unit: "g" }, { name: "Cooking oil", category: "oils", quantity: 8, unit: "ml" }, { name: "Salt", category: "other", quantity: 4, unit: "g" }],
    steps: ["Soak tamarind in warm water and extract a light juice.", "Crush cumin, pepper and garlic coarsely.", "Simmer tomato, tamarind water, salt and spices.", "Finish with a tempering, curry leaves and coriander."]
  },
  {
    id: "planner-plain-curd", name: "Plain Curd", description: "A cool bowl of plain curd as a simple accompaniment to a spiced meal.",
    region: "North Indian", state: "", cuisine: "Everyday", foodType: "vegetarian", mealTypes: ["lunch", "dinner"],
    prepMinutes: 2, cookMinutes: 0, servings: 4, imageUrl: "", mealRole: "side", isPlannerComponent: true,
    tags: [], ingredients: ["Yogurt"], ingredientAmounts: [{ name: "Yogurt", category: "dairy", quantity: 300, unit: "g" }],
    steps: ["Whisk the curd briefly until smooth.", "Chill and portion into bowls alongside the meal."]
  }
];

export const defaultMealPlan = [
  { day: "Mon", date: "Today", breakfast: "Mysore Masala Dosa", lunch: "Bisi Bele Bath", dinner: "Vegetable Khichdi" },
  { day: "Tue", date: "Tomorrow", breakfast: "Ven Pongal", lunch: "Hyderabadi Veg Biryani", dinner: "Chapati & Dal" },
  { day: "Wed", date: "Wed", breakfast: "Poha", lunch: "Punjabi Chole", dinner: "Dosa & Chutney" },
  { day: "Thu", date: "Thu", breakfast: "Idli & Sambar", lunch: "Rice & Sambar", dinner: "Paneer Curry" },
  { day: "Fri", date: "Fri", breakfast: "Upma", lunch: "Chettinad Chicken", dinner: "Curd Rice" },
  { day: "Sat", date: "Sat", breakfast: "Aloo Paratha", lunch: "Veg Pulao", dinner: "Roti & Mixed Veg" },
  { day: "Sun", date: "Sun", breakfast: "Pesarattu", lunch: "Family Thali", dinner: "Light Khichdi" }
];

export const groceryItems = [
  { id: "onions", name: "Onions", quantity: "1 kg", category: "Vegetables" },
  { id: "tomatoes", name: "Tomatoes", quantity: "1 kg", category: "Vegetables" },
  { id: "rice", name: "Rice", quantity: "2 kg", category: "Grains" },
  { id: "toor-dal", name: "Toor dal", quantity: "500 g", category: "Pulses" },
  { id: "potatoes", name: "Potatoes", quantity: "1 kg", category: "Vegetables" },
  { id: "curd", name: "Curd", quantity: "500 g", category: "Dairy" },
  { id: "curry-leaves", name: "Curry leaves", quantity: "2 bunches", category: "Herbs" },
  { id: "paneer", name: "Paneer", quantity: "200 g", category: "Dairy" }
];
