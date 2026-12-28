import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, Utensils, X } from "lucide-react";
import { supabase } from "../lib/supabase";

type Category = {
  id: number; slug: string; name: string; description: string; icon: string; display_order: number;
};
type Dish = {
  id: string; name: string; localName: string; description: string; region: string; state: string;
  category: Category | null; foodType: string; mealTypes: string[]; homeContext: string;
  ingredients: string[]; cookingMethod: string; sourceName: string; sourceUrl: string;
  editorialStatus: string; imageUrl: string; imageAlt: string; imageCredit: string;
  imageSourceUrl: string; imageLicense: string; imageStatus: string;
};
type Props = { initialRegion?: string };
const meals = ["breakfast", "lunch", "dinner", "snack"];
const foodTypeLabels: Record<string, string> = {
  vegetarian: "Vegetarian", egg: "Contains egg", non_vegetarian: "Non-vegetarian",
};
const contextLabels: Record<string, string> = {
  everyday_table: "Everyday home meal", breakfast_tiffin: "Breakfast & tiffin",
  seasonal: "Seasonal preparation", festival_or_occasion: "Festival or occasion",
  regional_specialty: "Regional specialty",
};
const mealLabels: Record<string, string> = {
  breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snacks",
};

export default function FoodAtlas({ initialRegion = "" }: Props) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState(initialRegion);
  const [category, setCategory] = useState("");
  const [meal, setMeal] = useState("");
  const [foodType, setFoodType] = useState("all");
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);

  useEffect(() => setRegion(initialRegion), [initialRegion]);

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
            .eq("is_active", true).order("display_order"),
          supabase.from("regional_dishes")
            .select("id,name,local_name,description,region_id,state_id,category_id,food_type,meal_types,home_context,staple_ingredients,cooking_method,source_name,source_url,editorial_status,image_url,image_alt,image_credit,image_source_url,image_license,image_status,states(name),food_regions(name)")
            .eq("is_published", true).order("name"),
        ]);
        if (categoryResult.error) throw categoryResult.error;
        if (dishResult.error) throw dishResult.error;
        const categoryRows = (categoryResult.data ?? []) as Category[];
        const categoryById = new Map(categoryRows.map((item) => [item.id, item]));
        const mapped = (dishResult.data ?? []).map((row) => ({
          id: row.id, name: row.name, localName: row.local_name ?? "",
          description: row.description, region: row.food_regions?.name ?? "",
          state: row.states?.name ?? "", category: categoryById.get(row.category_id) ?? null,
          foodType: row.food_type, mealTypes: row.meal_types ?? [],
          homeContext: row.home_context, ingredients: row.staple_ingredients ?? [],
          cookingMethod: row.cooking_method ?? "", sourceName: row.source_name,
          sourceUrl: row.source_url ?? "", editorialStatus: row.editorial_status,
          imageUrl: row.image_url ?? "", imageAlt: row.image_alt ?? row.name,
          imageCredit: row.image_credit ?? "", imageSourceUrl: row.image_source_url ?? "",
          imageLicense: row.image_license ?? "", imageStatus: row.image_status ?? "missing",
        } satisfies Dish));
        if (active) { setCategories(categoryRows); setDishes(mapped); }
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "The regional food catalogue could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAtlas();
    return () => { active = false; };
  }, []);

  const regions = useMemo(() => [...new Set(dishes.map((item) => item.region).filter(Boolean))].sort(), [dishes]);
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return dishes.filter((dish) => {
      const text = [dish.name, dish.localName, dish.description, dish.region, dish.state,
        ...dish.ingredients, dish.category?.name ?? ""].join(" ").toLocaleLowerCase();
      return (!query || text.includes(query))
        && (!region || dish.region === region)
        && (!category || dish.category?.slug === category)
        && (!meal || dish.mealTypes.includes(meal))
        && (foodType === "all" || dish.foodType === foodType);
    });
  }, [dishes, search, region, category, meal, foodType]);

  const resetFilters = () => {
    setSearch(""); setRegion(""); setCategory(""); setMeal(""); setFoodType("all");
  };
  const hasPhoto = (dish: Dish) => Boolean(dish.imageUrl && dish.imageStatus === "verified" && !failedImages.includes(dish.id));
  const markImageFailed = (dishId: string) => setFailedImages((current) => current.includes(dishId) ? current : [...current, dishId]);

  return (
    <section className="food-atlas page-section">
      <header className="food-atlas-hero">
        <div className="food-atlas-hero-copy">
          <span className="eyebrow">THALINEST FOOD JOURNAL</span>
          <p className="food-atlas-kicker">A taste of home, from every corner of India</p>
          <h1>Every region has<br /><em>a story to serve.</em></h1>
          <p className="food-atlas-intro">Discover the everyday plates, family recipes, seasonal ingredients and food traditions that make each part of India unique.</p>
          <div className="food-atlas-stats">
            <span><strong>{loading ? "—" : dishes.length}</strong> dish stories</span>
            <span><strong>{loading ? "—" : new Set(dishes.map((item) => item.state)).size}</strong> states &amp; UTs</span>
            <span><strong>{loading ? "—" : categories.length}</strong> food categories</span>
          </div>
        </div>
        <div className="food-atlas-hero-art" aria-hidden="true">
          <div className="food-atlas-hero-plate"><span>🍛</span><i>🌿</i></div>
          <span className="food-atlas-art-note">Made with a little<br />bit of home.</span>
        </div>
      </header>

      <div className="food-atlas-tools">
        <label className="food-atlas-search">
          <Search size={20} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a dish, ingredient or place" aria-label="Search regional dishes" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={18} /></button>}
        </label>
        <div className="food-atlas-filter-row">
          <label className="food-atlas-select"><span>Explore region</span>
            <select value={region} onChange={(event) => setRegion(event.target.value)}>
              <option value="">All India</option>
              {regions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="food-atlas-select"><span>Food style</span>
            <select value={foodType} onChange={(event) => setFoodType(event.target.value)}>
              <option value="all">All food types</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="egg">Contains egg</option>
              <option value="non_vegetarian">Non-vegetarian</option>
            </select>
          </label>
          <button className="food-atlas-reset" onClick={resetFilters}>Clear filters</button>
        </div>
      </div>

      <div className="food-atlas-section-heading">
        <div><span className="eyebrow muted-eyebrow">BROWSE BY CRAVING</span><h2>What sounds good today?</h2></div>
      </div>
      <div className="food-atlas-meal-row">
        <button className={!meal ? "is-selected" : ""} onClick={() => setMeal("")}>Any meal</button>
        {meals.map((item) => (
          <button key={item} className={meal === item ? "is-selected" : ""} onClick={() => setMeal(meal === item ? "" : item)}>{mealLabels[item]}</button>
        ))}
      </div>

      <div className="food-atlas-category-heading">
        <span className="eyebrow muted-eyebrow">THE FOOD COLLECTION</span>
        <div className="food-atlas-category-row" aria-label="Dish categories">
          <button className={category === "" ? "food-category-chip is-selected" : "food-category-chip"} onClick={() => setCategory("")}>Everything</button>
          {categories.map((item) => (
            <button key={item.id} className={category === item.slug ? "food-category-chip is-selected" : "food-category-chip"} onClick={() => setCategory(category === item.slug ? "" : item.slug)}>
              <span>{item.icon}</span>{item.name}
            </button>
          ))}
        </div>
      </div>

      <div className="food-atlas-results-heading">
        <div><strong>{filtered.length} dishes to discover</strong><span>{region || "Across India"}{category ? " · " + (categories.find((item) => item.slug === category)?.name ?? "") : ""}</span></div>
        <span className="food-atlas-results-note">Small batch, big regional variety</span>
      </div>

      {error && <div className="empty-state"><Utensils size={30} /><strong>Food atlas unavailable</strong><span>{error}</span></div>}
      {loading && <div className="empty-state"><Utensils size={30} /><strong>Setting the table</strong><span>Loading India’s home-food stories.</span></div>}
      {!loading && !error && filtered.length > 0 && (
        <div className="food-atlas-grid">
          {filtered.map((dish) => (
            <button className="food-atlas-card" key={dish.id} onClick={() => setSelectedDish(dish)}>
              <span className="food-atlas-photo">
                {hasPhoto(dish)
                  ? <img src={dish.imageUrl} alt={dish.imageAlt} loading="lazy" onError={() => markImageFailed(dish.id)} />
                  : <span className="food-atlas-photo-placeholder"><span>{dish.category?.icon ?? "🍽️"}</span><small>Photo coming soon</small></span>}
                <span className={dish.foodType === "vegetarian" ? "food-type food-veg" : "food-type food-nonveg"}>{foodTypeLabels[dish.foodType] ?? dish.foodType}</span>
                <span className="food-atlas-photo-location">{dish.state}</span>
              </span>
              <span className="food-atlas-card-body">
                <span className="food-atlas-card-category">{dish.category?.name ?? "Regional dish"}</span>
                <strong>{dish.name}</strong>
                {dish.localName && <span className="food-atlas-local">{dish.localName}</span>}
                <span className="food-atlas-card-description">{dish.description}</span>
                <span className="food-atlas-card-footer">{dish.mealTypes.map((item) => mealLabels[item] ?? item).join(" · ")}{dish.editorialStatus !== "locally_reviewed" && <small className="food-atlas-review-note">Dish reference · local review pending</small>}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      {!loading && !error && filtered.length === 0 && (
        <div className="empty-state"><Search size={30} /><strong>No dishes match those filters</strong><span>Try another region, category or search.</span><button className="button button-primary" onClick={resetFilters}>Show all dishes</button></div>
      )}

      {selectedDish && (
        <div className="sheet-backdrop food-atlas-backdrop" role="presentation" onClick={() => setSelectedDish(null)}>
          <section className="food-atlas-detail" role="dialog" aria-modal="true" aria-labelledby="food-atlas-detail-title" onClick={(event) => event.stopPropagation()}>
            <button className="icon-button food-atlas-detail-close" onClick={() => setSelectedDish(null)} aria-label="Close dish details"><X size={20} /></button>
            {hasPhoto(selectedDish)
              ? <img className="food-atlas-detail-image" src={selectedDish.imageUrl} alt={selectedDish.imageAlt} />
              : <div className="food-atlas-detail-icon">{selectedDish.category?.icon ?? "🍽️"}</div>}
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
              <span>{selectedDish.editorialStatus === "locally_reviewed" ? "Locally reviewed food reference" : "Starter food reference · awaiting local review"}</span>
              <small>{selectedDish.sourceName}</small>
              {selectedDish.sourceUrl && <a href={selectedDish.sourceUrl} target="_blank" rel="noreferrer">Food reference <ArrowUpRight size={15} /></a>}
              {selectedDish.imageCredit && <small>Photo: {selectedDish.imageCredit} · {selectedDish.imageLicense}</small>}
              {selectedDish.imageSourceUrl && <a href={selectedDish.imageSourceUrl} target="_blank" rel="noreferrer">Image licence &amp; attribution <ArrowUpRight size={15} /></a>}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
