import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  ArrowRight, Bookmark, CalendarDays, Check, ChefHat, ChevronDown, Clock3, Compass,
  Heart, Home, MapPin, Plus, Search, ShoppingBasket, ShoppingCart, SlidersHorizontal,
  Pencil, Sparkles, Utensils, UserRound, Users, X
} from "lucide-react";
import AccountDialog from "./components/AccountDialog";
import FoodAtlas from "./components/FoodAtlas";
import HouseholdPanel from "./components/HouseholdPanel";
import { demoRecipes, type Recipe } from "./data/recipes";
import { addDaysISO, buildDailyMealSuggestions, buildLocalGroceryItems, formatDayLabel, getMondayISO, mergeDailyMealSuggestions, selectDailyFeaturedRecipes, toLocalISODate, composeMealAssignments, ensureComposedMealAssignments, countPlannedMealSlots, type MealSlot, type PantryStock, type PlanAssignment, type ShoppingItem, formatQuantity } from "./lib/meal-planner";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

type Tab = "home" | "explore" | "plan" | "shop" | "saved" | "household";
type Preference = { region: string; cuisine: string; foodType: string };
type RegionOption = { id: number; name: string; slug: string; sort_order: number };
type StateOption = { id: number; name: string; slug: string; region_id: number; sort_order: number };
type CuisineOption = { id: number; name: string; slug: string; state_id: number | null; city_id: number | null };
type IngredientOption = { id: string | null; name: string; category: string; defaultUnit: string };
const preferenceKey = "thalinest.preferences.v1";
const savedKey = "thalinest.savedRecipes.v1";
const shoppingKey = "thalinest.shopping.v1";
const pantryKey = "thalinest.pantry.v1";
const planStorageKey = (weekStart: string) => `thalinest.weekPlan.v1.${weekStart}`;
const initialPreferences: Preference = { region: "", cuisine: "", foodType: "all" };
const locationRegionKey = "thalinest.detectedFoodRegion.v1";
const manualRegionKey = "thalinest.manualFoodRegion.v1";
function foodRegionFromCoordinates(latitude: number, longitude: number): string {
  // Approximate food-region defaults only; this is not intended to identify a state or city.
  if (longitude >= 88.4 && latitude >= 20) return "Northeast Indian";
  if (longitude < 75.5 && latitude >= 15 && latitude < 25.5) return "West Indian";
  if (latitude < 20 && longitude >= 74.5) return "South Indian";
  if (latitude < 15) return "South Indian";
  if (latitude >= 25.5 && longitude < 82.5) return "North Indian";
  if (latitude >= 20 && latitude < 25.5 && longitude >= 75.5 && longitude < 82.5) return "Central Indian";
  if (longitude >= 82.5 && latitude >= 18 && latitude < 29.5) return "East Indian";
  return latitude >= 24 ? "North Indian" : latitude < 20 ? "South Indian" : "";
}

const regionCards = [
  { name: "North Indian", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80" },
  { name: "South Indian", image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80" },
  { name: "West Indian", image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=700&q=80" },
  { name: "East Indian", image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=700&q=80" },
  { name: "Central Indian", image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80" },
  { name: "Northeast Indian", image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80" }
];

function readStorage<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}

async function fetchPantryStocks(userId: string): Promise<PantryStock[]> {
  const client = supabase;
  if (!client) return [];
  const { data: rows, error } = await client.from("pantry_items").select("id,ingredient_id,custom_name,quantity,unit").eq("user_id", userId).order("custom_name");
  if (error) throw error;
  const ids = [...new Set((rows ?? []).flatMap((row) => row.ingredient_id ? [row.ingredient_id] : []))];
  const { data: ingredients, error: ingredientError } = ids.length
    ? await client!.from("ingredients").select("id,name,category").in("id", ids)
    : { data: [], error: null };
  if (ingredientError) throw ingredientError;
  const byId = new Map((ingredients ?? []).map((item) => [item.id, item]));
  return (rows ?? []).map((row) => {
    const ingredient = row.ingredient_id ? byId.get(row.ingredient_id) : undefined;
    return { id: row.id, ingredientId: row.ingredient_id, name: row.custom_name ?? ingredient?.name ?? "Ingredient", category: ingredient?.category ?? "other", quantity: row.quantity, unit: row.unit };
  });
}

const fallbackIngredientOptions: IngredientOption[] = [...new Map(
  demoRecipes.flatMap((recipe) => recipe.ingredientAmounts ?? []).map((item) => [
    item.name.toLowerCase(),
    { id: item.ingredientId ?? null, name: item.name, category: item.category, defaultUnit: item.unit },
  ]),
).values()].sort((a, b) => a.name.localeCompare(b.name));

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [preferences, setPreferences] = useState<Preference>(() => readStorage(preferenceKey, initialPreferences));
  const [draftPreferences, setDraftPreferences] = useState<Preference>(preferences);
  const [locationRegion, setLocationRegion] = useState(() => readStorage(locationRegionKey, ""));
  const [locationStatus, setLocationStatus] = useState<"checking" | "ready" | "unavailable">("checking");
  const [regionPreferenceManual, setRegionPreferenceManual] = useState(() => readStorage(manualRegionKey, Boolean(readStorage<Preference>(preferenceKey, initialPreferences).region)));
  const [filterOpen, setFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showAllRecipes, setShowAllRecipes] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => readStorage(savedKey, []));
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(() => readStorage(shoppingKey, []));
  const [shoppingListId, setShoppingListId] = useState<string | null>(null);
  const [pantryItems, setPantryItems] = useState<PantryStock[]>(() => readStorage(pantryKey, []));
  const [pantryIngredientOptions, setPantryIngredientOptions] = useState<IngredientOption[]>(fallbackIngredientOptions);
  const [pantryIngredientChoice, setPantryIngredientChoice] = useState(() => {
    const first = fallbackIngredientOptions[0];
    return first ? (first.id ?? `local:${first.name}`) : "";
  });
  const [pantryQuantity, setPantryQuantity] = useState("100");
  const [pantryUnit, setPantryUnit] = useState("g");
  const [pantryLoading, setPantryLoading] = useState(false);
  const [pantrySaving, setPantrySaving] = useState(false);
  const [pantryError, setPantryError] = useState("");
  const [groceryLoading, setGroceryLoading] = useState(false);
  const [groceryError, setGroceryError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [toast, setToast] = useState("");
  const [planWeekStart, setPlanWeekStart] = useState(() => getMondayISO());
  const [activePlanDate, setActivePlanDate] = useState(() => toLocalISODate(new Date()));
  const [recommendationDay, setRecommendationDay] = useState(() => toLocalISODate(new Date()));
  const [planAssignments, setPlanAssignments] = useState<PlanAssignment[]>(() => readStorage(planStorageKey(getMondayISO()), []));
  const [planServings, setPlanServings] = useState(2);
  const [mealPlanId, setMealPlanId] = useState<string | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planSaving, setPlanSaving] = useState(false);
  const [planError, setPlanError] = useState("");
  const [mealPicker, setMealPicker] = useState<{ mealDate: string; mealSlot: MealSlot } | null>(null);
  const [mealPickerSearch, setMealPickerSearch] = useState("");
  const [authCallbackError, setAuthCallbackError] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>(() => isSupabaseConfigured ? [] : demoRecipes);
  const [connectedContent, setConnectedContent] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [profileReady, setProfileReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [regionOptions, setRegionOptions] = useState<RegionOption[]>([]);
  const [stateOptions, setStateOptions] = useState<StateOption[]>([]);
  const [cuisineOptions, setCuisineOptions] = useState<CuisineOption[]>([]);

  const modalOpen = filterOpen || selectedRecipe !== null || mealPicker !== null || accountOpen;
  useEffect(() => {
    if (!modalOpen) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const root = document.documentElement;
    const previousBody = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const previousRootOverflow = root.style.overflow;
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    return () => {
      body.style.position = previousBody.position;
      body.style.top = previousBody.top;
      body.style.left = previousBody.left;
      body.style.right = previousBody.right;
      body.style.width = previousBody.width;
      body.style.overflow = previousBody.overflow;
      root.style.overflow = previousRootOverflow;
      window.scrollTo(0, scrollY);
    };
  }, [modalOpen]);

  const regionNames = regionOptions.length ? regionOptions.map((item) => item.name) : regionCards.map((item) => item.name);
  const selectedRegionId = regionOptions.find((item) => item.name === draftPreferences.region)?.id;
  const regionStateOptions = stateOptions.filter((item) => !selectedRegionId || item.region_id === selectedRegionId);
  const visibleCuisines = cuisineOptions.filter((item) => !selectedRegionId || item.state_id === null || regionStateOptions.some((stateItem) => stateItem.id === item.state_id));
  const cuisineNames = cuisineOptions.length
    ? visibleCuisines.map((item) => item.name)
    : ["Hyderabadi", "Mysorean", "Mangalorean", "Udupi", "Coorg", "Chettinad", "Kongunadu", "Tamil", "Malabar", "Punjabi", "Awadhi", "Bengali", "Maharashtrian", "Gujarati", "Goan"];

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("household_invite")) setActiveTab("household");
  }, []);

  useEffect(() => localStorage.setItem(preferenceKey, JSON.stringify(preferences)), [preferences]);
  useEffect(() => {
    const url = new URL(window.location.href);
    const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
    const callbackError = url.searchParams.get("error_description") ?? url.searchParams.get("error") ?? hash.get("error_description") ?? hash.get("error");
    if (!callbackError) return;
    setAuthCallbackError(callbackError.replace(/\+/g, " "));
    setAccountOpen(true);
    ["error", "error_code", "error_description"].forEach((key) => { url.searchParams.delete(key); hash.delete(key); });
    url.hash = hash.toString() ? "#" + hash.toString() : "";
    window.history.replaceState(window.history.state, document.title, url.toString());
  }, []);
  useEffect(() => localStorage.setItem(manualRegionKey, JSON.stringify(regionPreferenceManual)), [regionPreferenceManual]);

  useEffect(() => {
    if (regionPreferenceManual) { setLocationStatus(locationRegion ? "ready" : "unavailable"); return; }
    const cachedRegion = readStorage(locationRegionKey, "");
    if (cachedRegion) {
      setLocationRegion(cachedRegion); setLocationStatus("ready");
      setPreferences((current) => current.region ? current : { ...current, region: cachedRegion });
      return;
    }
    if (!navigator.geolocation) { setLocationStatus("unavailable"); return; }
    navigator.geolocation.getCurrentPosition((position) => {
      const detected = foodRegionFromCoordinates(position.coords.latitude, position.coords.longitude);
      if (!detected) { setLocationStatus("unavailable"); return; }
      setLocationRegion(detected); localStorage.setItem(locationRegionKey, detected);
      setPreferences((current) => current.region ? current : { ...current, region: detected });
      setLocationStatus("ready");
    }, () => setLocationStatus("unavailable"), { enableHighAccuracy: false, maximumAge: 600000, timeout: 10000 });
  }, []);
  useEffect(() => { if (!authUser) localStorage.setItem(savedKey, JSON.stringify(savedIds)); }, [savedIds, authUser]);
  useEffect(() => localStorage.setItem(shoppingKey, JSON.stringify(shoppingItems)), [shoppingItems]);
  useEffect(() => { if (!authUser) localStorage.setItem(pantryKey, JSON.stringify(pantryItems)); }, [pantryItems, authUser]);

  useEffect(() => {
    if (!pantryIngredientOptions.length) return;
    if (!pantryIngredientOptions.some((item) => (item.id ?? `local:${item.name}`) === pantryIngredientChoice)) {
      const first = pantryIngredientOptions[0]; setPantryIngredientChoice(first.id ?? `local:${first.name}`); setPantryUnit(first.defaultUnit);
    }
  }, [pantryIngredientOptions, pantryIngredientChoice]);

  useEffect(() => {
    const updateRecommendationDay = () => { const today = toLocalISODate(new Date()); setRecommendationDay((current) => current === today ? current : today); };
    const timer = window.setInterval(updateRecommendationDay, 60_000);
    document.addEventListener("visibilitychange", updateRecommendationDay);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", updateRecommendationDay); };
  }, []);

  useEffect(() => {
    if (!supabase || !authUser) { setSavedIds(readStorage(savedKey, [])); return; }
    let active = true;
    async function loadSavedRecipes() {
      const { data, error } = await supabase!.from("saved_recipes").select("recipe_id").eq("user_id", authUser!.id);
      if (error) throw error;
      if (active) setSavedIds((data ?? []).map((row) => row.recipe_id));
    }
    void loadSavedRecipes().catch((error) => {
      console.warn("Unable to load saved ThaliNest recipes:", error);
      if (active) setToast("Saved dishes could not be loaded from your account.");
    });
    return () => { active = false; };
  }, [authUser]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getSession().then(({ data }) => { if (active) setAuthUser(data.session?.user ?? null); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setAuthUser(session?.user ?? null);
      if (!session) setProfileReady(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPantry() {
      if (!supabase || !authUser) { setPantryLoading(false); setPantryItems(readStorage(pantryKey, [])); return; }
      setPantryLoading(true); setPantryError("");
      try { const rows = await fetchPantryStocks(authUser.id); if (active) setPantryItems(rows); }
      catch (caught) { const message = caught instanceof Error ? caught.message : "Unable to load pantry stock."; if (active) setPantryError(message); }
      finally { if (active) setPantryLoading(false); }
    }
    void loadPantry(); return () => { active = false; };
  }, [authUser]);

  useEffect(() => {
    let active = true;
    async function loadWeekPlan() {
      setPlanLoading(true); setPlanError("");
      if (!supabase || !authUser) {
        setMealPlanId(null); setPlanServings(2);
        const storedAssignments = ensureComposedMealAssignments(readStorage<PlanAssignment[]>(planStorageKey(planWeekStart), []), recipes);
        const dailySuggestions = buildDailyMealSuggestions(planWeekStart, recipes, preferences, 2, recommendationDay);
        setPlanAssignments(mergeDailyMealSuggestions(storedAssignments, dailySuggestions)); setPlanLoading(false); return;
      }
      const client = supabase, currentUser = authUser;
      try {
        const { data: planRow, error: planLoadError } = await client.from("meal_plans").select("id,servings").eq("user_id", currentUser.id).eq("start_date", planWeekStart).maybeSingle();
        if (planLoadError) throw planLoadError;
        if (!active) return;
        if (!planRow) { setMealPlanId(null); setPlanServings(2); setPlanAssignments(buildDailyMealSuggestions(planWeekStart, recipes, preferences, 2, recommendationDay)); return; }
        const { data: mealRows, error: mealLoadError } = await client.from("planned_meals").select("id,meal_date,meal_slot").eq("meal_plan_id", planRow.id).order("meal_date");
        if (mealLoadError) throw mealLoadError;
        const mealIds = (mealRows ?? []).map((row) => row.id);
        const { data: recipeLinks, error: recipeLinksError } = mealIds.length
          ? await client.from("planned_meal_recipes").select("planned_meal_id,recipe_id,servings,selection_source,sort_order").in("planned_meal_id", mealIds).order("planned_meal_id").order("sort_order")
          : { data: [], error: null };
        if (recipeLinksError) throw recipeLinksError;
        const recipeIds = [...new Set((recipeLinks ?? []).map((row) => row.recipe_id))];
        const { data: recipeNames, error: recipeNamesError } = recipeIds.length
          ? await client!.from("recipes").select("id,name").in("id", recipeIds)
          : { data: [], error: null };
        if (recipeNamesError) throw recipeNamesError;
        const mealsById = new Map((mealRows ?? []).map((row) => [row.id, row]));
        const namesById = new Map((recipeNames ?? []).map((row) => [row.id, row.name]));
        const validSlots = new Set(["breakfast", "lunch", "dinner"]);
        const assignments: PlanAssignment[] = (recipeLinks ?? []).flatMap((row) => {
          const meal = mealsById.get(row.planned_meal_id), recipeName = namesById.get(row.recipe_id);
          if (!meal || !recipeName || !validSlots.has(meal.meal_slot)) return [];
          return [{ mealDate: meal.meal_date, mealSlot: meal.meal_slot as MealSlot, recipeId: row.recipe_id, recipeName, servings: row.servings, selectionSource: row.selection_source === "daily_suggestion" ? "daily_suggestion" : "manual" }];
        });
        if (active) {
          setMealPlanId(planRow.id); setPlanServings(planRow.servings);
          const suggestions = buildDailyMealSuggestions(planWeekStart, recipes, preferences, planRow.servings, recommendationDay);
          setPlanAssignments(mergeDailyMealSuggestions(ensureComposedMealAssignments(assignments, recipes), suggestions));
        }
      } catch (caught) {
        const message = caught instanceof Error ? caught.message : "Unable to load your saved weekly plan.";
        if (active) setPlanError(message);
        console.warn("Unable to load ThaliNest meal plan:", caught);
      } finally { if (active) setPlanLoading(false); }
    }
    void loadWeekPlan(); return () => { active = false; };
  }, [authUser, planWeekStart, recipes, preferences.region, preferences.cuisine, preferences.foodType, recommendationDay]);

  useEffect(() => {
    if (!supabase || !authUser) { setProfileReady(false); return; }
    const currentUser = authUser; let active = true;
    async function loadProfile() {
      try {
        const { data, error } = await supabase!.from("user_profiles").select("preferred_region_ids,preferred_cuisine_ids,food_preference").eq("user_id", currentUser.id).maybeSingle();
        if (error) throw error;
        if (data) {
          let region = "", cuisine = "";
          if (data.preferred_region_ids.length) { const { data: rows } = await supabase!.from("food_regions").select("name").in("id", data.preferred_region_ids); region = rows?.[0]?.name ?? ""; }
          if (data.preferred_cuisine_ids.length) { const { data: rows } = await supabase!.from("cuisines").select("name").in("id", data.preferred_cuisine_ids); cuisine = rows?.[0]?.name ?? ""; }
          if (active) setPreferences({ region, cuisine, foodType: data.food_preference });
        }
      } catch (caught) { console.warn("Unable to load ThaliNest profile preferences:", caught); }
      finally { if (active) setProfileReady(true); }
    }
    void loadProfile(); return () => { active = false; };
  }, [authUser]);

  useEffect(() => {
    if (!supabase || !authUser || !profileReady) return;
    const currentUser = authUser; let active = true;
    async function saveProfilePreferences() {
      try {
        const regionIds: number[] = [], cuisineIds: number[] = [];
        if (preferences.region) { const { data } = await supabase!.from("food_regions").select("id").eq("name", preferences.region).maybeSingle(); if (data) regionIds.push(data.id); }
        if (preferences.cuisine) { const { data } = await supabase!.from("cuisines").select("id").eq("name", preferences.cuisine).maybeSingle(); if (data) cuisineIds.push(data.id); }
        if (!active) return;
        const { error } = await supabase!.from("user_profiles").upsert({
          user_id: currentUser.id,
          display_name: typeof currentUser.user_metadata?.display_name === "string" ? currentUser.user_metadata.display_name : null,
          preferred_region_ids: regionIds, preferred_state_ids: [], preferred_cuisine_ids: cuisineIds,
          food_preference: preferences.foodType as "all" | "vegetarian" | "egg" | "non_vegetarian",
        }, { onConflict: "user_id" });
        if (error) throw error;
      } catch (caught) { console.warn("Unable to save ThaliNest profile preferences:", caught); }
    }
    void saveProfilePreferences(); return () => { active = false; };
  }, [authUser, profileReady, preferences]);

  useEffect(() => {
    const client = supabase; if (!client) return;
    let active = true;
    async function loadTaxonomy() {
      const [regionsResult, statesResult, cuisinesResult] = await Promise.all([
        client!.from("food_regions").select("id,name,slug,sort_order").eq("is_active", true).order("sort_order"),
        client!.from("states").select("id,name,slug,region_id,sort_order").eq("is_active", true).order("sort_order"),
        client!.from("cuisines").select("id,name,slug,state_id,city_id").eq("is_active", true).order("name"),
      ]);
      if (!active) return;
      if (regionsResult.error) console.warn("Unable to load food regions:", regionsResult.error);
      if (statesResult.error) console.warn("Unable to load states:", statesResult.error);
      if (cuisinesResult.error) console.warn("Unable to load cuisines:", cuisinesResult.error);
      if (regionsResult.data) setRegionOptions(regionsResult.data);
      if (statesResult.data) setStateOptions(statesResult.data);
      if (cuisinesResult.data) setCuisineOptions(cuisinesResult.data);
    }
    void loadTaxonomy().catch((error) => console.warn("Unable to load ThaliNest taxonomy:", error));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const client = supabase; if (!client) return;
    let active = true;
    async function loadRecipes() {
      const { data: recipeRows, error } = await client!.from("recipes").select("id,name,description,image_url,source_name,source_url,categories,food_type,meal_types,prep_minutes,cook_minutes,servings,states(name),cuisines(name),food_regions(name)").eq("is_published", true).order("name").limit(200);
      if (!active || error || !recipeRows?.length) { if (error) console.warn("Unable to load published recipes:", error); return; }
      const recipeIds = recipeRows.map((row) => row.id);
      const [{ data: recipeIngredientRows, error: ingredientRowsError }, { data: stepRows, error: stepRowsError }] = await Promise.all([
        client!.from("recipe_ingredients").select("recipe_id,ingredient_id,quantity,unit,sort_order").in("recipe_id", recipeIds).order("sort_order"),
        client!.from("recipe_steps").select("recipe_id,step_number,instruction").in("recipe_id", recipeIds).order("step_number"),
      ]);
      if (!active) return;
      if (ingredientRowsError) console.warn("Unable to load recipe ingredients:", ingredientRowsError);
      if (stepRowsError) console.warn("Unable to load recipe steps:", stepRowsError);
      const ingredientIds = [...new Set((recipeIngredientRows ?? []).map((row) => row.ingredient_id))];
      const { data: ingredientRows, error: ingredientNamesError } = ingredientIds.length
        ? await client!.from("ingredients").select("id,name,category,default_unit").in("id", ingredientIds)
        : { data: [], error: null };
      if (!active) return;
      if (ingredientNamesError) console.warn("Unable to load ingredient names:", ingredientNamesError);
      if (ingredientRows?.length) setPantryIngredientOptions(ingredientRows.map((row) => ({ id: row.id, name: row.name, category: row.category, defaultUnit: row.default_unit ?? "g" })));
      const ingredientById = new Map((ingredientRows ?? []).map((row) => [row.id, row]));
      const ingredientsByRecipe = new Map<string, typeof recipeIngredientRows>();
      for (const row of recipeIngredientRows ?? []) { const rows = ingredientsByRecipe.get(row.recipe_id) ?? []; rows.push(row); ingredientsByRecipe.set(row.recipe_id, rows); }
      const stepsByRecipe = new Map<string, string[]>();
      for (const row of stepRows ?? []) { const steps = stepsByRecipe.get(row.recipe_id) ?? []; steps.push(row.instruction); stepsByRecipe.set(row.recipe_id, steps); }
      const validMealTypes = new Set(["breakfast", "lunch", "dinner", "snack"]);
      const mapped: Recipe[] = recipeRows.map((row) => {
        const categories = row.categories ?? [];
        const mealRole = categories.includes("meal_role_staple") ? "staple" : categories.includes("meal_role_side") ? "side" : categories.includes("meal_role_main") ? "main" : categories.includes("meal_role_complete") ? "complete" : undefined;
        const amounts = (ingredientsByRecipe.get(row.id) ?? []).flatMap((item) => {
          const ingredient = ingredientById.get(item.ingredient_id); if (!ingredient) return [];
          return [{ ingredientId: ingredient.id, name: ingredient.name, category: ingredient.category, quantity: item.quantity ?? 0, unit: item.unit }];
        });
        return {
          id: row.id, name: row.name, description: row.description ?? "", region: row.food_regions?.name ?? "", state: row.states?.name ?? "", cuisine: row.cuisines?.name ?? "", sourceName: row.source_name ?? "", sourceUrl: row.source_url ?? "", editorialStatus: categories.includes("editorial_review_pending") ? "review_pending" : undefined,
          mealRole, isPlannerComponent: categories.includes("planner_component"),
          foodType: row.food_type === "egg" || row.food_type === "non_vegetarian" ? row.food_type : "vegetarian",
          mealTypes: (row.meal_types ?? []).filter((value): value is Recipe["mealTypes"][number] => validMealTypes.has(value)),
          prepMinutes: row.prep_minutes ?? 0, cookMinutes: row.cook_minutes ?? 0, servings: row.servings ?? 2, imageUrl: row.image_url ?? "", tags: [],
          ingredients: amounts.map((item) => item.name), ingredientAmounts: amounts, steps: stepsByRecipe.get(row.id) ?? [],
        };
      });
      setRecipes(mapped); setConnectedContent(true);
    }
    void loadRecipes().catch((error) => console.warn("Unable to load ThaliNest recipe catalogue:", error));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((recipe) => {
      if (recipe.isPlannerComponent) return false;
      const matchesSearch = !q || [recipe.name, recipe.state, recipe.cuisine, recipe.description, ...recipe.ingredients].join(" ").toLowerCase().includes(q);
      const matchesRegion = !preferences.region || recipe.region === preferences.region;
      const matchesCuisine = !preferences.cuisine || recipe.cuisine === preferences.cuisine;
      const matchesFood = preferences.foodType === "all" || recipe.foodType === preferences.foodType;
      return matchesSearch && matchesRegion && matchesCuisine && matchesFood;
    });
  }, [recipes, search, preferences]);
  const featuredRecipes = useMemo(() => selectDailyFeaturedRecipes(filteredRecipes, 6, recommendationDay), [filteredRecipes, recommendationDay]);
  const savedRecipes = recipes.filter((recipe) => !recipe.isPlannerComponent && savedIds.includes(recipe.id));
  const itemsToBuy = shoppingItems.filter((item) => !item.isPurchased && item.quantity > 0).length;
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => { const isoDate = addDaysISO(planWeekStart, index); return { isoDate, ...formatDayLabel(isoDate) }; }), [planWeekStart]);
  const weekRangeLabel = `${formatDayLabel(planWeekStart).date} – ${formatDayLabel(addDaysISO(planWeekStart, 6)).date}`;
  const activePlanDay = weekDays.find((day) => day.isoDate === activePlanDate) ?? weekDays[0];
  const activeDayAssignments = planAssignments.filter((item) => item.mealDate === activePlanDay?.isoDate);
  const plannedMealsThisWeek = countPlannedMealSlots(planAssignments.filter((item) => item.mealDate >= planWeekStart && item.mealDate <= addDaysISO(planWeekStart, 6)));
  const planProgress = Math.min(100, Math.round((plannedMealsThisWeek / 21) * 100));
  const mealPickerRecipes = useMemo(() => {
    if (!mealPicker) return [];
    const candidates = recipes.filter((recipe) => recipe.mealTypes.includes(mealPicker.mealSlot) && !recipe.isPlannerComponent && recipe.mealRole !== "staple" && recipe.mealRole !== "side");
    const score = (recipe: Recipe) => (preferences.foodType === "all" || recipe.foodType === preferences.foodType ? 4 : 0) + (!preferences.region || recipe.region === preferences.region ? 2 : 0) + (!preferences.cuisine || recipe.cuisine === preferences.cuisine ? 1 : 0);
    return [...candidates].sort((left, right) => score(right) - score(left) || left.name.localeCompare(right.name));
  }, [mealPicker, recipes, preferences]);
  const filteredMealPickerRecipes = mealPickerRecipes.filter((recipe) => {
    const query = mealPickerSearch.trim().toLocaleLowerCase();
    return !query || [recipe.name, recipe.description, recipe.region, recipe.state, recipe.cuisine, ...recipe.tags, ...recipe.ingredients].join(" ").toLocaleLowerCase().includes(query);
  });

  useEffect(() => {
    if (activeTab !== "shop" || !authUser || !supabase || !mealPlanId) return;
    let active = true;
    async function loadExistingList() {
      const client = supabase!;
      const { data, error } = await client.from("grocery_lists").select("id").eq("user_id", authUser!.id).eq("meal_plan_id", mealPlanId!).eq("status", "active").maybeSingle();
      if (!active || error || !data) return;
      try { await loadShoppingList(data.id); } catch (caught) { console.warn("Unable to load saved grocery list:", caught); }
    }
    void loadExistingList(); return () => { active = false; };
  }, [activeTab, authUser, mealPlanId]);

  function notify(message: string) { setToast(message); }
  function requestLocationBasedRegion(showMessage = true) {
    setRegionPreferenceManual(false);
    if (!navigator.geolocation) { setLocationStatus("unavailable"); if (showMessage) notify("Location is unavailable on this device. Showing all India instead."); return; }
    setLocationStatus("checking");
    navigator.geolocation.getCurrentPosition((position) => {
      const detected = foodRegionFromCoordinates(position.coords.latitude, position.coords.longitude);
      if (!detected) { setLocationStatus("unavailable"); if (showMessage) notify("We could not identify a nearby food region. Showing all India."); return; }
      setLocationRegion(detected); localStorage.setItem(locationRegionKey, detected);
      setPreferences((current) => ({ ...current, region: detected, cuisine: "" }));
      setDraftPreferences((current) => ({ ...current, region: detected, cuisine: "" }));
      setLocationStatus("ready"); setFilterOpen(false);
      if (showMessage) notify("Regional food suggestions set to " + detected + ". You can change this any time.");
    }, () => { setLocationStatus("unavailable"); if (showMessage) notify("Location access was unavailable. Showing all India instead."); },
    { enableHighAccuracy: false, maximumAge: 600000, timeout: 10000 });
  }
  function refreshDailySuggestions() {
    const recommendationDay = `${toLocalISODate(new Date())}|${Date.now()}`;
    const suggestions = buildDailyMealSuggestions(planWeekStart, recipes, preferences, planServings, `${recommendationDay}|${Date.now()}`);
    const next = mergeDailyMealSuggestions(planAssignments, suggestions); setPlanAssignments(next);
    if (!authUser) localStorage.setItem(planStorageKey(planWeekStart), JSON.stringify(next));
    notify("Regional meal suggestions refreshed. Your manual selections were kept.");
  }
  async function toggleSaved(id: string) {
    const wasSaved = savedIds.includes(id), next = wasSaved ? savedIds.filter((item) => item !== id) : [...savedIds, id];
    setSavedIds(next);
    if (!authUser || !supabase) return;
    const result = wasSaved
      ? await supabase.from("saved_recipes").delete().eq("user_id", authUser.id).eq("recipe_id", id)
      : await supabase.from("saved_recipes").upsert({ user_id: authUser.id, recipe_id: id }, { onConflict: "user_id,recipe_id" });
    if (result.error) { setSavedIds(wasSaved ? [...next, id] : next.filter((savedId) => savedId !== id)); notify("Could not sync this saved dish. Please try again."); console.warn("Unable to update saved ThaliNest recipe:", result.error); }
  }
  function updatePlanSlot(mealDate: string, mealSlot: MealSlot, recipeId: string) {
    const next = planAssignments.filter((item) => !(item.mealDate === mealDate && item.mealSlot === mealSlot));
    if (recipeId) {
      const recipe = recipes.find((item) => item.id === recipeId); if (!recipe) return;
      next.push(...composeMealAssignments(mealDate, mealSlot, recipe, recipes, planServings, "manual"));
    }
    setPlanAssignments(next);
    if (!authUser) localStorage.setItem(planStorageKey(planWeekStart), JSON.stringify(next));
  }
  async function persistWeeklyPlan(): Promise<string> {
    if (!supabase || !authUser) throw new Error("Sign in before saving your weekly plan.");
    setPlanSaving(true); setPlanError("");
    try {
      const { data, error } = await supabase.rpc("save_weekly_meal_plan", {
        p_start_date: planWeekStart, p_end_date: addDaysISO(planWeekStart, 6), p_servings: planServings,
        p_assignments: planAssignments.map((item) => ({ meal_date: item.mealDate, meal_slot: item.mealSlot, recipe_id: item.recipeId, servings: item.servings, selection_source: item.selectionSource })),
      });
      if (error) throw error;
      setMealPlanId(data); return data;
    } catch (caught) { const message = caught instanceof Error ? caught.message : "Unable to save your weekly plan."; setPlanError(message); throw caught; }
    finally { setPlanSaving(false); }
  }
  async function saveWeeklyPlan() {
    if (!planAssignments.length) { setPlanError("Choose at least one meal before saving your weekly plan."); return; }
    if (!authUser || !supabase) { localStorage.setItem(planStorageKey(planWeekStart), JSON.stringify(planAssignments)); notify("Your weekly plan is saved on this device."); return; }
    try { await persistWeeklyPlan(); notify("Your weekly plan has been saved to your ThaliNest account."); }
    catch (caught) { notify(caught instanceof Error ? caught.message : "Unable to save your weekly plan."); }
  }
  async function loadShoppingList(listId: string) {
    if (!supabase) return;
    const { data: rows, error } = await supabase.from("grocery_list_items").select("id,ingredient_id,custom_name,quantity,unit,category,is_purchased").eq("grocery_list_id", listId);
    if (error) throw error;
    const ids = [...new Set((rows ?? []).flatMap((row) => row.ingredient_id ? [row.ingredient_id] : []))];
    const { data: ingredients, error: ingredientError } = ids.length ? await supabase.from("ingredients").select("id,name").in("id", ids) : { data: [], error: null };
    if (ingredientError) throw ingredientError;
    const byId = new Map((ingredients ?? []).map((item) => [item.id, item.name]));
    setShoppingItems((rows ?? []).map((row) => ({
      id: row.id, ingredientId: row.ingredient_id,
      name: row.custom_name ?? (row.ingredient_id ? byId.get(row.ingredient_id) : null) ?? "Ingredient",
      category: row.category, quantity: row.quantity ?? 0, unit: row.unit ?? "piece",
      isPurchased: row.is_purchased, inPantry: row.quantity === 0,
    })));
    setShoppingListId(listId);
  }
  async function addPantryStock() {
    const selected = pantryIngredientOptions.find((item) => (item.id ?? `local:${item.name}`) === pantryIngredientChoice);
    const quantity = Number(pantryQuantity);
    if (!selected || !Number.isFinite(quantity) || quantity <= 0) { setPantryError("Choose an ingredient and enter a quantity greater than zero."); return; }
    setPantrySaving(true); setPantryError("");
    try {
      if (authUser && supabase) {
        if (selected.id) {
          const existing = pantryItems.find((item) => item.ingredientId === selected.id && item.unit === pantryUnit);
          if (existing) { const { error } = await supabase.from("pantry_items").update({ quantity: existing.quantity + quantity }).eq("id", existing.id); if (error) throw error; }
          else { const { error } = await supabase.from("pantry_items").insert({ user_id: authUser.id, ingredient_id: selected.id, custom_name: null, quantity, unit: pantryUnit }); if (error) throw error; }
        }
        setPantryItems(await fetchPantryStocks(authUser.id));
      } else {
        setPantryItems((current) => {
          const match = current.find((item) => item.ingredientId === selected.id && item.name.toLowerCase() === selected.name.toLowerCase() && item.unit === pantryUnit);
          if (match) return current.map((item) => item.id === match.id ? { ...item, quantity: item.quantity + quantity } : item);
          return [...current, { id: `local:${selected.id ?? selected.name}|${pantryUnit}`, ingredientId: selected.id, name: selected.name, category: selected.category, quantity, unit: pantryUnit }];
        });
      }
      setPantryQuantity("100"); notify(`${selected.name} added to your pantry.`);
    } catch (caught) { const message = caught instanceof Error ? caught.message : "Unable to update your pantry."; setPantryError(message); notify(message); }
    finally { setPantrySaving(false); }
  }
  async function removePantryStock(item: PantryStock) {
    setPantryError("");
    try {
      if (authUser && supabase && !item.id.startsWith("local:")) { const { error } = await supabase.from("pantry_items").delete().eq("id", item.id); if (error) throw error; setPantryItems(await fetchPantryStocks(authUser.id)); }
      else setPantryItems((current) => current.filter((row) => row.id !== item.id));
    } catch (caught) { const message = caught instanceof Error ? caught.message : "Unable to remove this pantry item."; setPantryError(message); notify(message); }
  }
  async function createGroceryList() {
    if (!planAssignments.length) { setGroceryError("Add dishes to your weekly plan before calculating groceries."); setActiveTab("plan"); return; }
    setGroceryLoading(true); setGroceryError("");
    try {
      if (authUser && supabase) {
        const planId = await persistWeeklyPlan();
        const { data: listId, error } = await supabase.rpc("build_grocery_list_from_plan", { p_plan_id: planId });
        if (error) throw error;
        await loadShoppingList(listId); notify("Grocery quantities calculated. Pantry stock has been deducted.");
      } else {
        const items = buildLocalGroceryItems(planAssignments, recipes, shoppingItems, pantryItems);
        setShoppingItems(items); setShoppingListId(null); localStorage.setItem(shoppingKey, JSON.stringify(items));
        notify("Grocery quantities calculated from your weekly plan.");
      }
      setActiveTab("shop");
    } catch (caught) { const message = caught instanceof Error ? caught.message : "Unable to calculate the grocery list."; setGroceryError(message); notify(message); }
    finally { setGroceryLoading(false); }
  }
  async function toggleGroceryItem(item: ShoppingItem) {
    const nextPurchased = !item.isPurchased;
    setShoppingItems((current) => current.map((row) => row.id === item.id ? { ...row, isPurchased: nextPurchased } : row));
    if (authUser && supabase && shoppingListId && !item.id.startsWith("local:")) {
      const { error } = await supabase.from("grocery_list_items").update({ is_purchased: nextPurchased }).eq("id", item.id);
      if (error) { setShoppingItems((current) => current.map((row) => row.id === item.id ? { ...row, isPurchased: item.isPurchased } : row)); notify("Could not update the saved grocery item. Please try again."); }
    } else {
      const next = shoppingItems.map((row) => row.id === item.id ? { ...row, isPurchased: nextPurchased } : row); localStorage.setItem(shoppingKey, JSON.stringify(next));
    }
  }
  function addToPlan(recipe: Recipe) {
    const today = new Date(), todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const weekEnd = addDaysISO(planWeekStart, 6), mealDate = todayISO >= planWeekStart && todayISO <= weekEnd ? todayISO : planWeekStart;
    const slot = (recipe.mealTypes.find((item) => item === "lunch" || item === "breakfast" || item === "dinner") ?? "lunch") as MealSlot;
    updatePlanSlot(mealDate, slot, recipe.id); setSelectedRecipe(null); setActiveTab("plan"); notify(`${recipe.name} added to your weekly plan. Save the plan to sync it.`);
  }
  function renderRecipeCard(recipe: Recipe) {
    const saved = savedIds.includes(recipe.id);
    return (
      <article className="recipe-card" key={recipe.id}>
        <button className="recipe-image-button" onClick={() => setSelectedRecipe(recipe)} aria-label={`View ${recipe.name}`}>
          {recipe.imageUrl ? <img src={recipe.imageUrl} alt={recipe.name} loading="lazy" /> : <span className="recipe-image-fallback" aria-hidden="true"><ChefHat size={30}/><small>{recipe.state || recipe.region || "Indian home food"}</small></span>}
          <span className="image-time"><Clock3 size={13} /> {recipe.prepMinutes + recipe.cookMinutes} min</span>
        </button>
        <div className="recipe-card-body">
          <div className="recipe-card-heading">
            <button className="recipe-name" onClick={() => setSelectedRecipe(recipe)}>{recipe.name}</button>
            <button className={`icon-button save-button ${saved ? "is-saved" : ""}`} onClick={() => toggleSaved(recipe.id)} aria-label={saved ? "Remove saved recipe" : "Save recipe"}>
              <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
            </button>
          </div>
          <p className="recipe-meta">{[recipe.cuisine || recipe.state || recipe.region, recipe.foodType.replace("_", " "), recipe.mealTypes[0]].filter(Boolean).join(" · ")}</p>{recipe.editorialStatus === "review_pending" && <span className="recipe-review-status">Local cook review pending</span>}
          <p className="recipe-description">{recipe.description}</p>
          <button className="text-action" onClick={() => setSelectedRecipe(recipe)}>View recipe <ArrowRight size={14} /></button>
        </div>
      </article>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setActiveTab("home")} aria-label="ThaliNest home">
          <span className="brand-mark"><ChefHat size={21} /></span><span>ThaliNest</span>
        </button>
        <button className="location-pill" onClick={() => { setDraftPreferences(preferences); setFilterOpen(true); }}>
          <MapPin size={15} /><span>{locationStatus === "checking" ? "Finding local food" : preferences.region || "All India"}</span><ChevronDown size={14} />
        </button>
        <button className="avatar-button" onClick={() => setAccountOpen(true)} aria-label={authUser ? "Account" : "Sign in"} title={authUser ? "Account" : "Sign in"}><UserRound size={19} /></button>
      </header>

      <main className="main-content">
        {activeTab === "home" && <>
          <section className="hero">
            <div className="hero-copy">
              <span className="eyebrow">YOUR KITCHEN, IN SYNC</span>
              <h1>Make room for<br /><em>good food.</em></h1>
              <p>Find familiar favourites, plan your meals and make grocery shopping simpler.</p>
              <div className="hero-actions">
                <button className="button button-primary" onClick={() => setActiveTab("plan")}>Plan my week <ArrowRight size={16} /></button>
                <button className="button button-light" onClick={() => setActiveTab("explore")}>Explore dishes</button>
              </div>
            </div>
            <div className="hero-photo"><img src="https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1100&q=85" alt="Indian home-style thali" /><span className="hero-photo-label"><Sparkles size={14} /> Made for home</span></div>
          </section>

          <section className="preference-strip">
            <div className="preference-icon"><Heart size={18} /></div>
            <div className="preference-copy">
              <strong>{preferences.region || "Discover food from across India"}</strong>
              <span>{preferences.cuisine || "A good place to start"} · {preferences.foodType === "all" ? "Every preference" : preferences.foodType.replace("_", " ")}</span>
              <div className="preference-chips"><span className="chip">{preferences.region || "All India"}</span>{preferences.cuisine && <span className="chip">{preferences.cuisine}</span>}{preferences.foodType !== "all" && <span className="chip">{preferences.foodType}</span>}</div>
            </div>
            <button className="change-link" onClick={() => { setDraftPreferences(preferences); setFilterOpen(true); }}>Adjust <SlidersHorizontal size={14}/></button>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><span className="eyebrow muted-eyebrow">MAKE IT YOURS</span><h2>What sounds good?</h2></div><button className="text-action" onClick={() => setActiveTab("explore")}>See all <ArrowRight size={14}/></button></div>
            <div className="category-grid">
              <button className="category-card" onClick={() => notify("Daily meal suggestions selected.")}><img src="https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80" alt="" /><span className="category-overlay" /><span className="category-text"><strong>Daily meals</strong><small>Everyday favourites</small></span></button>
              <button className="category-card" onClick={() => notify("Festival and occasion discovery will be available in the next content module.")}><img src="https://images.unsplash.com/photo-1603905179139-9f5b8a1c4d8a?auto=format&fit=crop&w=700&q=80" alt="" /><span className="category-overlay" /><span className="category-text"><strong>Special occasions</strong><small>Festivals & celebrations</small></span></button>
              <button className="category-card" onClick={() => notify("Fit Life recipes will be added to the recipe catalogue.")}><img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80" alt="" /><span className="category-overlay" /><span className="category-text"><strong>Fit Life</strong><small>Feel-good food</small></span></button>
              <button className="category-card" onClick={() => { setPreferences(initialPreferences); setSearch(""); setActiveTab("explore"); }}><img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=80" alt="" /><span className="category-overlay" /><span className="category-text"><strong>Explore everything</strong><small>All regional dishes</small></span></button>
            </div>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><span className="eyebrow muted-eyebrow">DISCOVER INDIA</span><h2>Explore by food region</h2></div></div>
            <div className="region-grid">{regionCards.map((region) => <button className="region-card" key={region.name} onClick={() => { setPreferences((p) => ({ ...p, region: region.name, cuisine: "" })); setRegionPreferenceManual(true); setActiveTab("explore"); notify(`Showing ${region.name} dishes.`); }}><img src={region.image} alt="" /><span>{region.name}</span><ArrowRight size={15} /></button>)}</div>
          </section>

          <section className="section-block">
            <div className="section-heading"><div><span className="eyebrow muted-eyebrow">{filteredRecipes.length} COOKING GUIDES · {new Set(filteredRecipes.map((recipe) => recipe.state).filter(Boolean)).size} STATES</span><h2>{preferences.region ? "Picked for your taste" : "A fresh taste of India"}</h2></div><button className="text-action" onClick={() => { setDraftPreferences(preferences); setFilterOpen(true); }}>Filters <SlidersHorizontal size={15} /></button></div>
            <label className="recipe-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes, ingredients or cuisines" aria-label="Search dishes, ingredients or cuisines" />{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={16} /></button>}</label>
            <div className="recipe-grid">{(showAllRecipes || search.trim() ? filteredRecipes : featuredRecipes).map(renderRecipeCard)}{!filteredRecipes.length && <div className="empty-state"><Utensils size={28} /><strong>No dishes found</strong><span>Try clearing one of your filters.</span><button className="button button-primary" onClick={() => setPreferences(initialPreferences)}>Clear filters</button></div>}</div>
            {!search.trim() && filteredRecipes.length > 6 && <div className="recipe-catalogue-actions"><button className="text-action" onClick={() => setShowAllRecipes((current) => !current)}>{showAllRecipes ? "Show a fresh daily mix" : `Browse all ${filteredRecipes.length} recipes`} <ArrowRight size={14} /></button></div>}
          </section>
        </>}

        {activeTab === "explore" && <FoodAtlas initialRegion={preferences.region} />}

        {activeTab === "household" && (
          <section className="page-section">
            <div className="page-title-row"><div><span className="eyebrow muted-eyebrow">SHARED KITCHEN</span><h1>Household</h1><p>Manage family members and invite the people who cook with you.</p></div><span className="soft-badge"><Users size={14}/> Together</span></div>
            {authUser ? <HouseholdPanel user={authUser}/> : <div className="empty-state"><Users size={28}/><strong>Sign in to create a household</strong><span>Your shared kitchen is tied to your ThaliNest account.</span><button className="button button-primary" onClick={() => setAccountOpen(true)}>Sign in</button></div>}
          </section>
        )}

        {activeTab === "plan" && <section className="page-section planner-page">
          <header className="planner-hero">
            <div className="planner-hero-eyebrow"><span className="eyebrow muted-eyebrow">YOUR HOUSEHOLD MENU</span><span className="planner-region-chip"><MapPin size={13} /> {preferences.region || "All India"}</span></div>
            <div className="planner-hero-heading"><div><h1>Meals worth<br /><em>looking forward to.</em></h1><p>A colourful, practical menu for every morning, afternoon and evening.</p></div><div className="planner-progress-ring" aria-label={`${plannedMealsThisWeek} of 21 meals planned`}><strong>{plannedMealsThisWeek}<small>/21</small></strong><span>meals planned</span></div></div>
            <div className="planner-progress-track" aria-hidden="true"><span style={{ width: `${planProgress}%` }} /></div>
            <div className="planner-hero-footer">
              <div className="week-navigation planner-week-navigation"><button className="icon-button" onClick={() => { const next = addDaysISO(planWeekStart, -7); setPlanWeekStart(next); setActivePlanDate(next); }} aria-label="Previous week"><ChevronDown className="week-previous" size={17}/></button><strong>{weekRangeLabel}</strong><button className="icon-button" onClick={() => { const next = addDaysISO(planWeekStart, 7); setPlanWeekStart(next); setActivePlanDate(next); }} aria-label="Next week"><ChevronDown className="week-next" size={17}/></button><button className="week-today" onClick={() => { const today = toLocalISODate(new Date()); setPlanWeekStart(getMondayISO()); setActivePlanDate(today); }}>This week</button></div>
              <label className="planner-servings"><span>For</span><input type="number" min="1" max="100" value={planServings} aria-label="Household servings" onChange={(event) => { const nextServings = Math.min(100, Math.max(1, Number(event.target.value) || 1)); setPlanServings(nextServings); const nextAssignments = planAssignments.map((item) => ({ ...item, servings: nextServings })); setPlanAssignments(nextAssignments); if (!authUser) localStorage.setItem(planStorageKey(planWeekStart), JSON.stringify(nextAssignments)); }} /><span>people</span></label>
            </div>
          </header>
          <div className="planner-intro-bar"><div><span className="eyebrow muted-eyebrow">A MENU THAT FITS REAL LIFE</span><p>Inspired by familiar everyday dishes from across India. Browse the dish, check what goes into it, then make it yours.</p></div><span className="planner-data-note"><Check size={13}/> Recipes & quantities stored in ThaliNest</span></div>
          {preferences.region && <p className="planner-diversity-note">Starting with {preferences.region} dishes. Suggestions widen across India when local options run out.</p>}
          {planError && <p className="form-message form-error" role="alert">{planError}</p>}
          {planLoading ? <div className="empty-state planner-loading"><CalendarDays size={24}/><strong>Setting your table</strong><span>Loading the meals in your week.</span></div> : <>
            <nav className="planner-day-strip" aria-label="Choose a day">{weekDays.map((day) => {
              const dayCount = countPlannedMealSlots(planAssignments.filter((item) => item.mealDate === day.isoDate)), selected = day.isoDate === activePlanDay?.isoDate, isToday = day.isoDate === toLocalISODate(new Date());
              return <button type="button" key={day.isoDate} className={selected ? "planner-day-tab is-selected" : "planner-day-tab"} onClick={() => setActivePlanDate(day.isoDate)} role="tab" aria-selected={selected}><span>{day.day}</span><strong>{day.date.split(" ")[0]}</strong><small>{dayCount}/3 meals{isToday ? " · Today" : ""}</small></button>;
            })}</nav>
            {activePlanDay && <section className="planner-day-focus" aria-labelledby="planner-selected-date">
              <div className="planner-focus-heading"><div><span className="eyebrow muted-eyebrow">TODAY'S TABLE</span><h2 id="planner-selected-date">{activePlanDay.full}</h2><p>{countPlannedMealSlots(activeDayAssignments) === 3 ? "Breakfast, lunch and dinner are all planned." : `${countPlannedMealSlots(activeDayAssignments)} of 3 meals planned · Choose the rest below.`}</p></div><button type="button" className="planner-reshuffle" onClick={refreshDailySuggestions}><Sparkles size={15} /> Refresh ideas</button></div>
              <div className="planner-meal-stack">{(["breakfast", "lunch", "dinner"] as const).map((slot) => {
                const slotAssignments = activeDayAssignments.filter((item) => item.mealSlot === slot);
                const assigned = slotAssignments.find((item) => !recipes.find((recipe) => recipe.id === item.recipeId)?.isPlannerComponent) ?? slotAssignments[0];
                const assignedRecipe = recipes.find((recipe) => recipe.id === assigned?.recipeId);
                const companionRecipes = slotAssignments.filter((item) => item !== assigned).map((item) => recipes.find((recipe) => recipe.id === item.recipeId)).filter((recipe): recipe is Recipe => Boolean(recipe));
                const slotMeta = slot === "breakfast" ? { emoji: "🥣", time: "7:00 – 9:00 AM", prompt: "A good start to the day" } : slot === "lunch" ? { emoji: "🍛", time: "12:00 – 2:00 PM", prompt: "The midday meal" } : { emoji: "🍲", time: "7:00 – 9:00 PM", prompt: "A satisfying evening meal" };
                const ingredientRows = assignedRecipe?.ingredientAmounts ?? [];
                const scaled = ingredientRows.map((item) => ({ ...item, amount: item.quantity * ((assigned?.servings ?? planServings) / Math.max(1, assignedRecipe?.servings ?? 1)) }));
                return <article className="planner-meal-card" key={slot}>
                  <div className="planner-meal-photo">
                    <span className="planner-meal-fallback" aria-hidden="true">{slotMeta.emoji}</span>
                    {assignedRecipe?.imageUrl && <img src={assignedRecipe.imageUrl} alt={assignedRecipe.name} loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }} />}
                    <span className="planner-photo-label">{slotMeta.time}</span>
                    {assignedRecipe && <span className="planner-image-duration"><Clock3 size={12}/> {assignedRecipe.prepMinutes + assignedRecipe.cookMinutes} min</span>}
                  </div>
                  <div className="planner-meal-content">
                    <div className="planner-meal-label-row"><span className="planner-meal-label">{slot}</span><span className={assigned?.selectionSource === "daily_suggestion" ? "planner-origin suggested" : "planner-origin"}>{assigned ? (assigned.selectionSource === "daily_suggestion" ? "Suggested" : "Your choice") : "Not planned yet"}</span></div>
                    <strong className="planner-meal-title">{assignedRecipe?.name ?? assigned?.recipeName ?? slotMeta.prompt}</strong>
                    <p className="planner-meal-description">{assignedRecipe?.description ?? "Choose a dish from the ThaliNest collection to complete this meal."}</p>
                    {assignedRecipe && <div className="planner-meal-meta">{[assignedRecipe.state, assignedRecipe.cuisine, assignedRecipe.foodType === "vegetarian" ? "Vegetarian" : assignedRecipe.foodType === "egg" ? "Contains egg" : "Non-vegetarian"].filter(Boolean).join(" · ")}</div>}
                    {companionRecipes.length > 0 && <div className="planner-meal-components"><span>Served with</span><div className="planner-meal-component-list">{companionRecipes.map((recipe) => <span className="planner-meal-component" key={recipe.id}>{recipe.name}</span>)}</div></div>}
                    <div className="planner-ingredient-preview">
                      <div className="planner-ingredient-heading"><strong>What's going into it</strong><span>{ingredientRows.length ? `${ingredientRows.length} ingredients` : "Ingredients"} · {assigned ? `${assigned.servings} servings` : `${planServings} servings`}</span></div>
                      {scaled.length > 0 ? <div className="planner-ingredient-chips">{scaled.slice(0, 6).map((item) => <span key={item.name}>{item.name}<b>{formatQuantity(item.amount)} {item.unit}</b></span>)}</div> : <p className="planner-no-ingredients">Ingredient list appears when you choose a recipe with a structured recipe guide.</p>}
                      {assignedRecipe && assignedRecipe.ingredientAmounts && assignedRecipe.ingredientAmounts.length > 6 && <button className="planner-view-recipe" onClick={() => setSelectedRecipe(assignedRecipe)}>View all {assignedRecipe.ingredientAmounts.length} ingredients & method <ArrowRight size={13}/></button>}
                    </div>
                  </div>
                  <div className="planner-meal-actions">
                    {assignedRecipe && <button type="button" className="planner-view-recipe" onClick={() => setSelectedRecipe(assignedRecipe)}>Recipe details</button>}
                    <button type="button" className="planner-meal-edit" onClick={() => { setMealPicker({ mealDate: activePlanDay.isoDate, mealSlot: slot }); setMealPickerSearch(""); }}><Pencil size={14}/> {assigned ? "Change dish" : "Choose dish"}</button>
                  </div>
                </article>;
              })}</div>
            </section>}
          </>}
          <div className="planner-bottom-actions"><button className="button button-light" onClick={() => void saveWeeklyPlan()} disabled={planSaving || planLoading || !planAssignments.length}>{planSaving ? "Saving…" : "Save weekly plan"}</button><button className="button button-primary" onClick={() => void createGroceryList()} disabled={groceryLoading || planLoading || !planAssignments.length}>{groceryLoading ? "Calculating…" : "Build my grocery list"} <ArrowRight size={16}/></button></div>
          <p className="sheet-footnote planner-sync-note">{authUser ? "Your weekly menu syncs to your ThaliNest account when you save it." : "Your plan is saved on this device. Sign in to sync it across devices."}</p>
        </section>}{activeTab === "shop" && <section className="page-section">
          <div className="page-title-row"><div><span className="eyebrow muted-eyebrow">FROM YOUR WEEKLY PLAN</span><h1>Grocery basket</h1><p>Combined quantities, with pantry stock deducted for signed-in accounts.</p></div><span className="soft-badge"><ShoppingBasket size={14}/> {itemsToBuy} to buy</span></div>
          <div className="demo-alert"><span className="demo-dot" /> Starter recipe quantities are estimates for planning. Review them before relying on them for shopping.</div>
          {groceryError && <p className="form-message form-error" role="alert">{groceryError}</p>}
          <section className="pantry-panel" aria-labelledby="pantry-title">
            <div className="pantry-panel-heading"><div><h2 id="pantry-title">Pantry on hand</h2><p>Tell ThaliNest what you already have. Those quantities are deducted from your shopping list.</p></div><span className="pantry-count">{pantryItems.length} items</span></div>
            {pantryError && <p className="form-message form-error" role="alert">{pantryError}</p>}
            <div className="pantry-entry-row">
              <label className="pantry-field pantry-ingredient-field">Ingredient
                <select value={pantryIngredientChoice} onChange={(event) => { setPantryIngredientChoice(event.target.value); const option = pantryIngredientOptions.find((item) => (item.id ?? `local:${item.name}`) === event.target.value); if (option) setPantryUnit(option.defaultUnit); }}>
                  {pantryIngredientOptions.map((item) => <option key={item.id ?? item.name} value={item.id ?? `local:${item.name}`}>{item.name}</option>)}
                </select>
              </label>
              <label className="pantry-field">Quantity<input type="number" min="0.01" step="0.01" value={pantryQuantity} onChange={(event) => setPantryQuantity(event.target.value)} /></label>
              <label className="pantry-field">Unit<select value={pantryUnit} onChange={(event) => setPantryUnit(event.target.value)}><option value="g">g</option><option value="kg">kg</option><option value="ml">ml</option><option value="l">L</option><option value="piece">piece</option></select></label>
              <button className="button button-primary pantry-add-button" onClick={() => void addPantryStock()} disabled={pantrySaving || pantryLoading || !pantryIngredientChoice}>{pantrySaving ? "Adding…" : <><Plus size={15}/> Add</>}</button>
            </div>
            {pantryLoading ? <p className="pantry-empty">Loading pantry stock…</p> : pantryItems.length ? <div className="pantry-stock-list">{pantryItems.map((item) => <div className="pantry-stock-row" key={item.id}><span className="pantry-stock-name"><strong>{item.name}</strong><small>{item.category}</small></span><strong className="pantry-stock-quantity">{formatQuantity(item.quantity)} {item.unit}</strong><button className="icon-button pantry-remove-button" onClick={() => void removePantryStock(item)} aria-label={`Remove ${item.name} from pantry`}><X size={15}/></button></div>)}</div> : <p className="pantry-empty">Nothing in your pantry yet. Add ingredients you already have at home.</p>}
            <p className="pantry-footnote">{authUser ? "Pantry stock is saved to your ThaliNest account." : "Preview mode: pantry stock is saved on this device. Sign in to sync it across devices."} Recalculate your grocery list after changing pantry stock.</p>
          </section>
          <div className="grocery-toolbar"><span>{shoppingItems.length ? `${shoppingItems.length} ingredients in this list` : "No grocery list calculated yet"}</span><button className="button button-primary button-small" onClick={() => void createGroceryList()} disabled={groceryLoading || planLoading || !planAssignments.length}>{groceryLoading ? "Calculating…" : "Recalculate list"}</button></div>
          {shoppingItems.length ? <div className="grocery-list">{shoppingItems.map((item) => <label className={`grocery-row ${item.isPurchased ? "grocery-checked" : ""} ${item.inPantry ? "grocery-in-pantry" : ""}`} key={item.id}><input type="checkbox" checked={item.isPurchased} onChange={() => void toggleGroceryItem(item)} /><span className="custom-check"><Check size={13}/></span><span className="grocery-name"><strong>{item.name}</strong><small>{item.category}{item.inPantry ? " · In pantry" : ""}</small></span><span className="grocery-qty">{item.inPantry ? "In pantry" : `${formatQuantity(item.quantity)} ${item.unit}`}</span></label>)}</div> : <div className="empty-state"><ShoppingBasket size={28}/><strong>Your grocery list is empty</strong><span>Add dishes to your weekly planner, then calculate the combined ingredients here.</span><button className="button button-primary" onClick={() => setActiveTab("plan")}>Open meal planner</button></div>}
          <div className="inline-note platform-note"><ShoppingCart size={18}/><div><strong>Live grocery platform prices are not connected</strong><span>ThaliNest currently calculates ingredients and pantry deductions. It does not show invented stock or price comparisons, or add items to external carts.</span></div></div>
        </section>}

        {activeTab === "saved" && <section className="page-section">
          <div className="page-title-row"><div><span className="eyebrow muted-eyebrow">YOUR COLLECTION</span><h1>Saved dishes</h1><p>Your favourite recipes in one place.</p></div><span className="soft-badge"><Bookmark size={14}/> {savedRecipes.length} saved</span></div>
          <div className="recipe-grid">{savedRecipes.map(renderRecipeCard)}{!savedRecipes.length && <div className="empty-state"><Heart size={28}/><strong>No saved dishes yet</strong><span>Tap the bookmark on any recipe to keep it here.</span><button className="button button-primary" onClick={() => setActiveTab("home")}>Explore recipes</button></div>}</div>
        </section>}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        {([{id:"home" as const,label:"Home",icon:Home},{id:"explore" as const,label:"Explore",icon:Compass},{id:"plan" as const,label:"Plan",icon:CalendarDays},{id:"shop" as const,label:"Shop",icon:ShoppingCart},{id:"saved" as const,label:"Saved",icon:Bookmark}]).map((item) => {
          const Icon = item.icon;
          return <button key={item.id} className={activeTab === item.id ? "nav-active" : ""} onClick={() => setActiveTab(item.id)} aria-current={activeTab === item.id ? "page" : undefined}><span className="nav-icon-wrap"><Icon size={20}/></span><span className="nav-label">{item.label}</span></button>;
        })}
      </nav>

      {filterOpen && <div className="sheet-backdrop" role="presentation" onClick={() => setFilterOpen(false)}>
        <section className="filter-sheet" role="dialog" aria-modal="true" aria-labelledby="filter-title" onClick={(event) => event.stopPropagation()}>
          <div className="sheet-handle"/><div className="sheet-title"><div><span className="eyebrow muted-eyebrow">PERSONALISE DISCOVERY</span><h2 id="filter-title">Food preferences</h2></div><button className="icon-button" onClick={() => setFilterOpen(false)} aria-label="Close"><X size={20}/></button></div>
          <label className="field-label">Food region<select value={draftPreferences.region} onChange={(e) => setDraftPreferences((p) => ({ ...p, region: e.target.value, cuisine: "" }))}><option value="">All India</option>{regionNames.map((v) => <option key={v}>{v}</option>)}</select></label>
          <label className="field-label">Cuisine<select value={draftPreferences.cuisine} onChange={(e) => { const selectedName = e.target.value, selected = cuisineOptions.find((item) => item.name === selectedName), parentState = stateOptions.find((item) => item.id === selected?.state_id), parentRegion = regionOptions.find((item) => item.id === parentState?.region_id); setDraftPreferences((p) => ({ ...p, cuisine: selectedName, region: parentRegion?.name ?? p.region })); }}><option value="">Any cuisine</option>{cuisineNames.map((v) => <option key={v}>{v}</option>)}</select></label>
          <label className="field-label">Food preference<select value={draftPreferences.foodType} onChange={(e) => setDraftPreferences((p) => ({ ...p, foodType: e.target.value }))}><option value="all">All food types</option><option value="vegetarian">Vegetarian</option><option value="egg">Egg</option><option value="non_vegetarian">Non-vegetarian</option></select></label>
          <div className="location-preference-row"><span>{locationStatus === "ready" && locationRegion ? "Device location suggests " + locationRegion + "." : "Use your device location for a regional starting point."}</span><button type="button" className="text-action" onClick={() => requestLocationBasedRegion(true)}>Use my location</button></div>
          <div className="sheet-actions"><button className="button button-light" onClick={() => { setDraftPreferences(initialPreferences); setPreferences(initialPreferences); setRegionPreferenceManual(true); }}>All India</button><button className="button button-primary" onClick={() => { setPreferences(draftPreferences); setRegionPreferenceManual(true); setFilterOpen(false); notify("Your food preferences have been saved."); }}>Save preferences</button></div>
          <p className="sheet-footnote">Your selections are remembered on this device. You can change them whenever you like.</p>
        </section>
      </div>}

      {selectedRecipe && <div className="sheet-backdrop recipe-backdrop" role="presentation" onClick={() => setSelectedRecipe(null)}>
        <section className="recipe-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
          <button className="modal-close icon-button" onClick={() => setSelectedRecipe(null)} aria-label="Close"><X size={20}/></button>
          {selectedRecipe.imageUrl ? <img className="modal-image" src={selectedRecipe.imageUrl} alt={selectedRecipe.name}/> : <div className="modal-image recipe-modal-placeholder" aria-hidden="true"><ChefHat size={42}/><span>{selectedRecipe.state || selectedRecipe.region}</span></div>}
          <div className="modal-body"><span className="eyebrow muted-eyebrow">{selectedRecipe.state} · {selectedRecipe.cuisine}</span><h2>{selectedRecipe.name}</h2><p>{selectedRecipe.description}</p>
            {(selectedRecipe.sourceName || selectedRecipe.sourceUrl) && <div className="recipe-reference-note"><strong>Regional food reference</strong><span>{selectedRecipe.sourceName || "Regional food reference"}. The reference supports the dish’s regional context; the household quantities and method are a ThaliNest adaptation, not a verified canonical recipe.</span>{selectedRecipe.sourceUrl && <a href={selectedRecipe.sourceUrl} target="_blank" rel="noreferrer">Read the source</a>}</div>}
            <p className="recipe-editorial-note">{selectedRecipe.editorialStatus === "review_pending" ? "Editorial draft · This guide has not yet been reviewed by a cook from this region. Quantities and method are ThaliNest starting points; local ingredients, methods and proportions may differ." : "Home-style guide · Quantities are starting points. Local cooks may use different ingredients, proportions and methods."}</p>
            <div className="recipe-facts"><span><Clock3 size={15}/> {selectedRecipe.prepMinutes + selectedRecipe.cookMinutes} min</span><span><Utensils size={15}/> {selectedRecipe.servings} servings</span></div>
            <h3>Ingredients</h3><ul className="ingredient-list">{selectedRecipe.ingredients.map((ingredient) => <li key={ingredient}>{ingredient}</li>)}</ul>
            <h3>Cooking steps</h3><ol className="steps-list">{selectedRecipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <button className="button button-primary full-button" onClick={() => addToPlan(selectedRecipe)}>Add to today's plan <Plus size={16}/></button>
          </div>
        </section>
      </div>}

      {mealPicker && <div className="sheet-backdrop meal-picker-backdrop" role="presentation" onClick={() => setMealPicker(null)}>
        <section className="meal-picker-dialog" role="dialog" aria-modal="true" aria-labelledby="meal-picker-title" onClick={(event) => event.stopPropagation()}>
          <div className="meal-picker-heading"><div><span className="eyebrow muted-eyebrow">PERSONALISE YOUR WEEK</span><h2 id="meal-picker-title">Choose a {mealPicker.mealSlot} dish</h2><p>{weekDays.find((day) => day.isoDate === mealPicker.mealDate)?.full ?? mealPicker.mealDate} · Pick any dish from your recipe collection.</p></div><button className="icon-button" onClick={() => setMealPicker(null)} aria-label="Close dish picker"><X size={20}/></button></div>
          <label className="meal-picker-search"><Search size={18}/><input value={mealPickerSearch} onChange={(event) => setMealPickerSearch(event.target.value)} placeholder="Search dishes, regions or ingredients" aria-label="Search dishes" autoFocus/>{mealPickerSearch && <button type="button" onClick={() => setMealPickerSearch("")} aria-label="Clear search"><X size={16}/></button>}</label>
          <div className="meal-picker-grid">{filteredMealPickerRecipes.map((recipe) => {
            const selected = planAssignments.some((item) => item.mealDate === mealPicker.mealDate && item.mealSlot === mealPicker.mealSlot && item.recipeId === recipe.id), recipeEmoji = mealPicker.mealSlot === "breakfast" ? "🥣" : mealPicker.mealSlot === "lunch" ? "🍛" : "🍲";
            return <button type="button" key={recipe.id} className={selected ? "meal-choice-card is-selected" : "meal-choice-card"} aria-pressed={selected} onClick={() => { updatePlanSlot(mealPicker.mealDate, mealPicker.mealSlot, recipe.id); setMealPicker(null); setMealPickerSearch(""); }}>
              <span className="meal-choice-photo"><span className="meal-choice-fallback" aria-hidden="true">{recipeEmoji}</span>{recipe.imageUrl && <img src={recipe.imageUrl} alt={recipe.name} loading="lazy" onError={(event) => event.currentTarget.remove()}/>}<span className="meal-choice-time"><Clock3 size={12}/> {recipe.prepMinutes + recipe.cookMinutes} min</span></span>
              <span className="meal-choice-copy"><strong>{recipe.name}</strong><small>{recipe.state} · {recipe.region}</small><small>{recipe.foodType === "vegetarian" ? "Vegetarian" : recipe.foodType === "egg" ? "Contains egg" : "Non-vegetarian"}</small></span>
              {selected && <span className="meal-choice-selected"><Check size={13}/> Selected</span>}
            </button>;
          })}{!filteredMealPickerRecipes.length && <div className="empty-state meal-picker-empty"><Search size={24}/><strong>No matching dishes</strong><span>Try another name, ingredient or region.</span></div>}</div>
          <div className="meal-picker-footer">{planAssignments.some((item) => item.mealDate === mealPicker.mealDate && item.mealSlot === mealPicker.mealSlot) && <button className="button button-light" onClick={() => { updatePlanSlot(mealPicker.mealDate, mealPicker.mealSlot, ""); setMealPicker(null); }}>Clear this meal</button>}<button className="button button-primary" onClick={() => setMealPicker(null)}>Done</button></div>
        </section>
      </div>}

      <AccountDialog open={accountOpen} user={authUser} callbackError={authCallbackError} onClose={() => setAccountOpen(false)} onOpenHousehold={() => { setAccountOpen(false); setActiveTab("household"); }} />
      {toast && <div className="toast" role="status">{toast}</div>}
      {!isSupabaseConfigured && <div className="connection-note">Preview mode · Connect Supabase to load published recipes.</div>}
      {isSupabaseConfigured && !connectedContent && <div className="connection-note">Connected to Supabase · Showing starter recipes until published content is added.</div>}
    </div>
  );
}

export default App;
