import type { Recipe } from "../data/recipes";

export type MealSlot = "breakfast" | "lunch" | "dinner";
export type PlanSelectionSource = "manual" | "daily_suggestion";

export interface RecommendationPreferences {
  region?: string;
  state?: string;
  cuisine?: string;
  foodType?: string;
}

export interface PlanAssignment {
  mealDate: string;
  mealSlot: MealSlot;
  recipeId: string;
  recipeName: string;
  servings: number;
  selectionSource?: PlanSelectionSource;
}

export interface PantryStock {
  id: string;
  ingredientId: string | null;
  name: string;
  category: string;
  quantity: number;
  unit: string;
}

export interface ShoppingItem {
  id: string;
  ingredientId: string | null;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  isPurchased: boolean;
  inPantry: boolean;
}

export function toLocalISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getMondayISO(date = new Date()): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);
  return toLocalISODate(monday);
}

export function addDaysISO(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return toLocalISODate(date);
}

export function formatDayLabel(isoDate: string): { day: string; date: string; full: string } {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return {
    day: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date),
    date: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(date),
    full: new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(date),
  };
}

export function formatQuantity(value: number): string {
  if (Number.isInteger(value)) return String(value);
  return value < 10 ? value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "") : value.toFixed(1);
}

function stableHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Build a balanced set of daily home-page features. It rotates by day while
 * deliberately spreading choices across regions, states, cuisines and meal styles.
 */
export function selectDailyFeaturedRecipes(
  recipes: Recipe[],
  limit = 6,
  daySeed = toLocalISODate(new Date()),
): Recipe[] {
  const selected: Recipe[] = [];
  const remaining = [...recipes];
  const regionUse = new Map<string, number>();
  const stateUse = new Map<string, number>();
  const cuisineUse = new Map<string, number>();
  const foodTypeUse = new Map<string, number>();
  const mealTypeUse = new Map<string, number>();

  while (selected.length < Math.max(0, limit) && remaining.length) {
    remaining.sort((left, right) => {
      const score = (recipe: Recipe) => {
        const region = recipe.region || "Unknown";
        const state = recipe.state || "Unknown";
        const cuisine = recipe.cuisine || "Unknown";
        const mealBalance = recipe.mealTypes.reduce(
          (total, meal) => total + (mealTypeUse.get(meal) ?? 0), 0,
        ) / Math.max(recipe.mealTypes.length, 1);
        const diversityPenalty =
          (regionUse.get(region) ?? 0) * 10000
          + (stateUse.get(state) ?? 0) * 2500
          + (cuisineUse.get(cuisine) ?? 0) * 900
          + (foodTypeUse.get(recipe.foodType) ?? 0) * 180
          + mealBalance * 140;
        return diversityPenalty + stableHash(daySeed + "|" + recipe.id) % 100;
      };
      return score(left) - score(right) || left.name.localeCompare(right.name);
    });

    const recipe = remaining.shift()!;
    selected.push(recipe);
    const region = recipe.region || "Unknown";
    const state = recipe.state || "Unknown";
    const cuisine = recipe.cuisine || "Unknown";
    regionUse.set(region, (regionUse.get(region) ?? 0) + 1);
    stateUse.set(state, (stateUse.get(state) ?? 0) + 1);
    cuisineUse.set(cuisine, (cuisineUse.get(cuisine) ?? 0) + 1);
    foodTypeUse.set(recipe.foodType, (foodTypeUse.get(recipe.foodType) ?? 0) + 1);
    for (const meal of recipe.mealTypes) {
      mealTypeUse.set(meal, (mealTypeUse.get(meal) ?? 0) + 1);
    }
  }

  return selected;
}

/**
 * Build a seven-day menu without cycling through a tiny regional subset.
 * Explicit food type remains a hard filter. Region, state and cuisine are
 * preferred in order, but the pool progressively widens when unused local
 * recipes run out. A recipe is repeated only after every eligible recipe for
 * that meal slot has been used in the current week.
 */
export function buildDailyMealSuggestions(
  startDate: string,
  recipes: Recipe[],
  preferences: RecommendationPreferences,
  servings = 2,
  recommendationDay = toLocalISODate(new Date()),
): PlanAssignment[] {
  const slots: MealSlot[] = ["breakfast", "lunch", "dinner"];
  const suggestions: PlanAssignment[] = [];
  const recipeUse = new Map<string, number>();
  const stateUse = new Map<string, number>();
  const cuisineUse = new Map<string, number>();
  const lastUsedAt = new Map<string, number>();
  const preferenceKeys = (["region", "state", "cuisine"] as const)
    .filter((key) => Boolean(preferences[key]));
  const tierKeys: Array<Array<(typeof preferenceKeys)[number]>> = [];
  const addTier = (keys: Array<(typeof preferenceKeys)[number]>) => {
    const signature = keys.join("|");
    if (!tierKeys.some((tier) => tier.join("|") === signature)) tierKeys.push(keys);
  };

  addTier(preferenceKeys);
  for (const key of ["cuisine", "state", "region"] as const) {
    if (preferenceKeys.includes(key)) addTier(preferenceKeys.filter((candidate) => candidate !== key));
  }
  for (const key of ["region", "state", "cuisine"] as const) {
    if (preferenceKeys.includes(key)) addTier([key]);
  }
  addTier([]);

  for (let offset = 0; offset < 7; offset += 1) {
    const mealDate = addDaysISO(startDate, offset);
    const dayAssignments: PlanAssignment[] = [];

    for (const mealSlot of slots) {
      const eligible = recipes.filter((recipe) =>
        recipe.mealTypes.includes(mealSlot)
        && (preferences.foodType === undefined || preferences.foodType === "all" || recipe.foodType === preferences.foodType),
      );
      if (!eligible.length) continue;

      const matchesTier = (recipe: Recipe, keys: Array<(typeof preferenceKeys)[number]>) =>
        keys.every((key) => recipe[key] === preferences[key]);

      let candidates: Recipe[] = [];
      for (const keys of tierKeys) {
        const fresh = eligible.filter((recipe) =>
          matchesTier(recipe, keys) && (recipeUse.get(recipe.id) ?? 0) === 0,
        );
        if (fresh.length) {
          candidates = fresh;
          break;
        }
      }

      // A repeat is the last resort: only after all meal-eligible options are used.
      if (!candidates.length) candidates = eligible;

      const slotIndex = offset * slots.length + slots.indexOf(mealSlot);
      const seed = [
        recommendationDay, mealDate, mealSlot,
        preferences.region ?? "all-regions",
        preferences.state ?? "all-states",
        preferences.cuisine ?? "all-cuisines",
        preferences.foodType ?? "all",
      ].join("|");

      const ranked = [...candidates].sort((left, right) => {
        const score = (recipe: Recipe) => {
          const lastUsed = lastUsedAt.get(recipe.id);
          const gap = lastUsed === undefined ? 99 : slotIndex - lastUsed;
          const recentRepeat = gap <= 2 ? 1400 : gap <= 4 ? 420 : gap <= 6 ? 120 : 0;
          const sameCuisineToday = dayAssignments.some((item) =>
            recipes.find((entry) => entry.id === item.recipeId)?.cuisine === recipe.cuisine,
          ) ? 120 : 0;
          const sameStateToday = dayAssignments.some((item) =>
            recipes.find((entry) => entry.id === item.recipeId)?.state === recipe.state,
          ) ? 55 : 0;
          const statePenalty = (stateUse.get(recipe.state || "Unknown") ?? 0) * 25;
          const cuisinePenalty = (cuisineUse.get(recipe.cuisine || "Unknown") ?? 0) * 35;
          const reusePenalty = (recipeUse.get(recipe.id) ?? 0) * 10000;
          const tieBreak = stableHash(seed + "|" + recipe.id) % 100;
          return reusePenalty + recentRepeat + sameCuisineToday + sameStateToday
            + statePenalty + cuisinePenalty + tieBreak;
        };
        return score(left) - score(right) || left.name.localeCompare(right.name);
      });

      const recipe = ranked[0];
      recipeUse.set(recipe.id, (recipeUse.get(recipe.id) ?? 0) + 1);
      stateUse.set(recipe.state || "Unknown", (stateUse.get(recipe.state || "Unknown") ?? 0) + 1);
      cuisineUse.set(recipe.cuisine || "Unknown", (cuisineUse.get(recipe.cuisine || "Unknown") ?? 0) + 1);
      lastUsedAt.set(recipe.id, slotIndex);
      const assignment: PlanAssignment = {
        mealDate, mealSlot, recipeId: recipe.id, recipeName: recipe.name,
        servings, selectionSource: "daily_suggestion",
      };
      dayAssignments.push(assignment);
      suggestions.push(assignment);
    }
  }

  return suggestions;
}

/** Replace generated choices without changing meals the user picked manually. */
export function mergeDailyMealSuggestions(
  existing: PlanAssignment[],
  suggestions: PlanAssignment[],
): PlanAssignment[] {
  const manual = existing.filter((item) => item.selectionSource !== "daily_suggestion");
  const lockedSlots = new Set(manual.map((item) => `${item.mealDate}|${item.mealSlot}`));
  return [...manual, ...suggestions.filter((item) => !lockedSlots.has(`${item.mealDate}|${item.mealSlot}`))]
    .sort((left, right) => left.mealDate.localeCompare(right.mealDate) || left.mealSlot.localeCompare(right.mealSlot));
}

function normaliseUnit(quantity: number, unit: string): { quantity: number; unit: string } {
  const normalised = unit.trim().toLowerCase();
  if (normalised === "kg") return { quantity: quantity * 1000, unit: "g" };
  if (normalised === "gram" || normalised === "grams") return { quantity, unit: "g" };
  if (normalised === "l" || normalised === "litre" || normalised === "litres") return { quantity: quantity * 1000, unit: "ml" };
  if (normalised === "pcs" || normalised === "pc" || normalised === "pieces") return { quantity, unit: "piece" };
  return { quantity, unit: normalised || "unit" };
}

function itemKey(ingredientId: string | null, name: string, unit: string): string {
  return `${ingredientId ?? name.trim().toLowerCase()}|${unit}`;
}

export function buildLocalGroceryItems(
  assignments: PlanAssignment[],
  recipes: Recipe[],
  previous: ShoppingItem[] = [],
  pantry: PantryStock[] = [],
): ShoppingItem[] {
  const totals = new Map<string, {
    ingredientId: string | null;
    name: string;
    category: string;
    quantity: number;
    unit: string;
  }>();

  for (const assignment of assignments) {
    const recipe = recipes.find((item) => item.id === assignment.recipeId);
    if (!recipe?.ingredientAmounts?.length) continue;
    const scale = assignment.servings / Math.max(recipe.servings, 1);

    for (const amount of recipe.ingredientAmounts) {
      const normalised = normaliseUnit(amount.quantity * scale, amount.unit);
      const key = itemKey(amount.ingredientId ?? null, amount.name, normalised.unit);
      const existing = totals.get(key);
      if (existing) existing.quantity += normalised.quantity;
      else totals.set(key, {
        ingredientId: amount.ingredientId ?? null,
        name: amount.name,
        category: amount.category,
        quantity: normalised.quantity,
        unit: normalised.unit,
      });
    }
  }

  const pantryByKey = new Map<string, number>();
  for (const item of pantry) {
    const normalised = normaliseUnit(item.quantity, item.unit);
    const key = itemKey(item.ingredientId, item.name, normalised.unit);
    pantryByKey.set(key, (pantryByKey.get(key) ?? 0) + normalised.quantity);
  }

  const previousByKey = new Map(previous.map((item) => [
    itemKey(item.ingredientId, item.name, item.unit),
    item,
  ]));

  return [...totals.entries()]
    .map(([key, value]) => {
      const old = previousByKey.get(key);
      const remaining = Math.max(value.quantity - (pantryByKey.get(key) ?? 0), 0);
      return {
        id: old?.id ?? `local:${key}`,
        ingredientId: value.ingredientId,
        name: value.name,
        category: value.category,
        quantity: Math.round(remaining * 1000) / 1000,
        unit: value.unit,
        isPurchased: old?.isPurchased ?? false,
        inPantry: remaining === 0,
      };
    })
    .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
}
