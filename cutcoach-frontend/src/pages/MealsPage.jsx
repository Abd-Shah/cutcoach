import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config";

export default function MealsPage() {
  const [meals, setMeals] = useState([]);
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const totalCalories = meals.reduce((sum, m) => sum + m.calories, 0);
  const totalProtein = meals.reduce((sum, m) => sum + (m.protein || 0), 0);

  // Fetch meals on mount
  useEffect(() => {
    async function fetchMeals() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE_URL}/api/meals`);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        setMeals(data);
      } catch (err) {
        console.error(err);
        setError("Could not load meals. Make sure backend is running.");
      } finally {
        setLoading(false);
      }
    }

    fetchMeals();
  }, []);

  async function handleAddMeal(e) {
    e.preventDefault();
    if (!name || !calories) return;

    try {
      setSaving(true);
      const res = await fetch(`${API_BASE_URL}/api/meals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          calories: Number(calories),
          protein: protein ? Number(protein) : null,
        }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const newMeal = await res.json();
      setMeals((prev) => [...prev, newMeal]);
      setName("");
      setCalories("");
      setProtein("");
    } catch (err) {
      console.error(err);
      setError("Could not save meal.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteMeal(id) {
    try {
      await fetch(`${API_BASE_URL}/api/meals/${id}`, {
        method: "DELETE",
      });
      setMeals((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error(err);
      setError("Could not delete meal.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50 p-6">
        <h1 className="text-3xl font-bold mb-4">Meals</h1>
        <p className="text-slate-300 text-sm">Loading meals…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Meals</h1>
        <p className="text-slate-400 text-sm">
          Log what you eat and keep an eye on today&apos;s calories and protein.
        </p>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>

      {/* Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Total calories
          </p>
          <p className="mt-2 text-2xl font-semibold">{totalCalories} kcal</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Total protein
          </p>
          <p className="mt-2 text-2xl font-semibold">{totalProtein} g</p>
        </div>
      </div>

      {/* Main content: form + list */}
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)]">
        {/* Add meal form */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-3">Add a meal</h2>
          <form className="space-y-4" onSubmit={handleAddMeal}>
            <div>
              <label className="block text-sm mb-1">Meal name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                           focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. Greek yogurt with berries"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm mb-1">Calories (kcal)</label>
                <input
                  type="number"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                             focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. 450"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">
                  Protein (g){" "}
                  <span className="text-slate-500 text-xs">(optional)</span>
                </label>
                <input
                  type="number"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                             focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. 30"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 font-semibold disabled:opacity-60"
            >
              {saving ? "Saving…" : "Add meal"}
            </button>
          </form>
        </div>

        {/* Meal list */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-3">Today&apos;s meals</h2>
          {meals.length === 0 ? (
            <p className="text-sm text-slate-400">
              No meals logged yet. Add your first meal on the left.
            </p>
          ) : (
            <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {meals.map((meal) => (
                <li
                  key={meal.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium">{meal.name}</p>
                    <p className="text-slate-400 text-xs">
                      {meal.calories} kcal
                      {meal.protein ? ` · ${meal.protein} g protein` : ""}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteMeal(meal.id)}
                    className="text-xs text-slate-400 hover:text-red-400"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
