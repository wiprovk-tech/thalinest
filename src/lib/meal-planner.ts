import type { Recipe } from "../data/recipes";

export type MealSlot = "breakfast" | "lunch" | "dinner";

export interface PlanAssignment {
  mealDate: string;
  mealSlot: MealSlot;
  recipeId: string;
  recipeName: string;
  servings: number;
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
