import { useEffect, useMemo, useState } from "react";
import { Search, Utensils, X, ArrowUpRight } from "lucide-react";
import { supabase } from "../lib/supabase";

type Category = {
  id: number; slug: string; name: string; description: string; icon: string; display_order: number;
};
type Dish = {
  id: string; name: string; localName: string; description: string; region: string; state: string;
  categoryId: number; category: Category | null; foodType: string; mealTypes: string[];
  homeContext: string; ingredients: string[]; cookingMethod: string; sourceName: string;
  sourceUrl: string; editorialStatus: string;
};
type Props = { initialRegion?: string };

const meals = ["breakfast", "lunch", "dinner", "snack"];
const foodTypeLabels: Record<string, string> = {
  vegetarian: "Vegetarian", egg: "Egg", non_vegetarian: "Non-vegetarian",
};
const contextLabels: Record<string, string> = {
  everyday_table: "Everyday home meal", breakfast_tiffin: "Breakfast & tiffin",
  seasonal: "Seasonal preparation", festival_or_occasion: "Festival or occasion",
  regional_specialty: "Regional specialty",
};
const mealLabels: Record<string, string> = {
  breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack",
};

export default function FoodAtlas({ initialRegion = "" }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState(initialRegion);
  const [state, setState] = useState("");
  const [category, setCategory] = useState("");
  const [meal, setMeal] = useState("");
  const [foodType, setFoodType] = useState("all");
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);

  useEffect(() => {
    setRegion(initialRegion);
    setState("");
  }, [initialRegion]);

  useEffect(() => {
    let active = true;
    async function loadAtlas() {
      if (!supabase) {
        setError("Connect ThaliNest to its food catalogue to browse regional dishes.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError("");
      try {
        const [categoryResult, dishResult] = await Promise.all([
          supabase.from("dish_categories")
            .select("id,slug,name,description,icon,display_order")
            .eq("is_active", true)
            .order("display_order"),
          supabase.from("regional_dishes")
            .select("id,name,local_name,description,region_id,state_id,category_id,food_type,meal_types,home_context,staple_ingredients,cooking_method,source_name,source_url,editorial_status,states(name),food_regions(name)")
            .eq("is_published", true)
            .order("name"),
        ]);
        if (categoryResult.error) throw categoryResult.error;
        if (dishResult.error) throw dishResult.error;
        const categoryRows = (categoryResult.data ?? []) as Category[];
        const categoryById = new Map(categoryRows.map((item) => [item.id, item]));
        const mapped = (dishResult.data ?? []).map((row) => ({
          id: row.id,
          name: row.name,
          localName: row.local_name ?? "",
          description: row.description,
          region: row.food_regions?.name ?? "",
          state: row.states?.name ?? "",
          categoryId: row.category_id,
          category: categoryById.get(row.category_id) ?? null,
          foodType: row.food_type,
          mealTypes: row.meal_types ?? [],
          homeContext: row.home_context,
          ingredients: row.staple_ingredients ?? [],
          cookingMethod: row.cooking_method ?? "",
          sourceName: row.source_name,
          sourceUrl: row.source_url ?? "",
          editorialStatus: row.editorial_status,
        } satisfies Dish));
        if (active) {
          setCategories(categoryRows);
          setDishes(mapped);
        }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "The regional food catalogue could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAtlas();
    return () => { active = false; };
  }, []);

  const regions = useMemo(
    () => [...new Set(dishes.map((item) => item.region).filter(Boolean))].sort(),
    [dishes],
  );
  const states = useMemo(
    () => [...new Set(dishes.filter((item) => !region || item.region === region).map((item) => item.state).filter(Boolean))].sort(),
    [dishes, region],
  );
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return dishes.filter((dish) => {
      const text = [dish.name, dish.localName, dish.description, dish.region, dish.state, ...dish.ingredients, dish.category?.name ?? ""].join(" ").toLocaleLowerCase();
      return (!query || text.includes(query))
        && (!region || dish.region === region)
        && (!state || dish.state === state)
        && (!category || dish.category?.slug === category)
        && (!meal || dish.mealTypes.includes(meal))
        && (foodType === "all" || dish.foodType === foodType);
    });
  }, [dishes, search, region, state, category, meal, foodType]);

  const resetFilters = () => {
    setSearch(""); setRegion(""); setState(""); setCategory(""); setMeal(""); setFoodType("all");
  };

  return (
    <section className="food-atlas page-section">
      <header className="food-atlas-hero">
        <span className="eyebrow muted-eyebrow">THE INDIA HOME-FOOD ATLAS</span>
        <h1>Food traditions, <em>from every corner.</em></h1>
        <p>Browse dishes associated with everyday kitchens, regional ingredients and family tables across India.</p>
        <div className="food-atlas-stats">
          <span><strong>{loading ? "—" : regions.length}</strong> food regions</span>
          <span><strong>{loading ? "—" : new Set(dishes.map((item) => item.state)).size}</strong> states &amp; UTs</span>
          <span><strong>{loading ? "—" : dishes.length}</strong> dish references</span>
        </div>
      </header>

      <div className="food-atlas-note">
        <strong>How to read this collection</strong>
        <span>These are representative regional food traditions, not a ranked list of India’s “favourite” dishes. Recipes and daily habits vary by district, community, season and household. Starter entries are marked for local review.</span>
      </div>

      <div className="food-atlas-tools">
        <label className="food-atlas-search">
          <Search size={17} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes, ingredients or states" aria-label="Search regional dishes" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={15} /></button>}
        </label>
        <div className="food-atlas-filters">
          <label><span>Region</span>
            <select value={region} onChange={(event) => { setRegion(event.target.value); setState(""); }}>
              <option value="">All India</option>
              {regions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label><span>State / UT</span>
            <select value={state} onChange={(event) => setState(event.target.value)}>
              <option value="">All in region</option>
              {states.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label><span>Food type</span>
            <select value={foodType} onChange={(event) => setFoodType(event.target.value)}>
              <option value="all">All types</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="egg">Egg</option>
              <option value="non_vegetarian">Non-vegetarian</option>
            </select>
          </label>
        </div>
      </div>

      <div className="food-atlas-category-row" aria-label="Dish categories">
        <button className={category === "" ? "food-category-chip is-selected" : "food-category-chip"} onClick={() => setCategory("")}>All categories</button>
        {categories.map((item) => (
          <button key={item.id} className={category === item.slug ? "food-category-chip is-selected" : "food-category-chip"} onClick={() => setCategory(category === item.slug ? "" : item.slug)}>
            <span>{item.icon}</span>{item.name}
          </button>
        ))}
      </div>

      <div className="food-atlas-meals">
        <span>Meal</span>
        {meals.map((item) => (
          <button key={item} className={meal === item ? "is-selected" : ""} onClick={() => setMeal(meal === item ? "" : item)}>{mealLabels[item]}</button>
        ))}
      </div>

      <div className="food-atlas-results-heading">
        <div><strong>{filtered.length} dishes</strong><span>{state || region || "Across India"}{category ? " · " + (categories.find((item) => item.slug === category)?.name ?? "") : ""}</span></div>
        <button onClick={resetFilters}>Reset filters</button>
      </div>

      {error && <div className="empty-state"><Utensils size={26} /><strong>Food atlas unavailable</strong><span>{error}</span></div>}
      {loading && <div className="empty-state"><Utensils size={26} /><strong>Loading India’s food traditions</strong><span>Bringing together regional dish references.</span></div>}
      {!loading && !error && filtered.length > 0 && (
        <div className="food-atlas-grid">
          {filtered.map((dish) => (
            <button className="food-atlas-card" key={dish.id} onClick={() => setSelectedDish(dish)}>
              <span className="food-atlas-card-top">
                <span className="food-atlas-emoji">{dish.category?.icon ?? "🍽️"}</span>
                <span className={dish.foodType === "vegetarian" ? "food-type food-veg" : "food-type food-nonveg"}>{foodTypeLabels[dish.foodType] ?? dish.foodType}</span>
              </span>
              <strong>{dish.name}</strong>
              {dish.localName && <span className="food-atlas-local">{dish.localName}</span>}
              <span className="food-atlas-card-description">{dish.description}</span>
              <span className="food-atlas-card-meta">{dish.state} <i>·</i> {dish.region}</span>
              <span className="food-atlas-card-footer">
                <span>{dish.category?.name ?? "Regional dish"}</span>
                <span>{dish.mealTypes.map((item) => mealLabels[item] ?? item).join(" / ")}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state"><Search size={27} /><strong>No dishes match these filters</strong><span>Try another state, category or search term.</span><button className="button button-primary" onClick={resetFilters}>Clear filters</button></div>
      )}

      {selectedDish && (
        <div className="sheet-backdrop food-atlas-backdrop" role="presentation" onClick={() => setSelectedDish(null)}>
          <section className="food-atlas-detail" role="dialog" aria-modal="true" aria-labelledby="food-atlas-detail-title" onClick={(event) => event.stopPropagation()}>
            <button className="icon-button food-atlas-detail-close" onClick={() => setSelectedDish(null)} aria-label="Close dish details"><X size={19} /></button>
            <div className="food-atlas-detail-icon">{selectedDish.category?.icon ?? "🍽️"}</div>
            <span className="eyebrow muted-eyebrow">{selectedDish.state} · {selectedDish.region}</span>
            <h2 id="food-atlas-detail-title">{selectedDish.name}</h2>
            {selectedDish.localName && <p className="food-atlas-detail-local">{selectedDish.localName}</p>}
            <p className="food-atlas-detail-description">{selectedDish.description}</p>
            <div className="food-atlas-detail-tags">
              <span>{foodTypeLabels[selectedDish.foodType] ?? selectedDish.foodType}</span>
              <span>{contextLabels[selectedDish.homeContext] ?? "Regional dish"}</span>
              {selectedDish.mealTypes.map((item) => <span key={item}>{mealLabels[item] ?? item}</span>)}
            </div>
            <h3>Common building blocks</h3>
            <div className="food-atlas-ingredients">{selectedDish.ingredients.map((item) => <span key={item}>{item}</span>)}</div>
            {selectedDish.cookingMethod && <p className="food-atlas-method"><strong>Cooking style:</strong> {selectedDish.cookingMethod}</p>}
            <div className="food-atlas-source">
              <span>Editorial reference · needs local review</span>
              <small>{selectedDish.sourceName}</small>
              {selectedDish.sourceUrl && <a href={selectedDish.sourceUrl} target="_blank" rel="noreferrer">Open reference <ArrowUpRight size={13} /></a>}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
