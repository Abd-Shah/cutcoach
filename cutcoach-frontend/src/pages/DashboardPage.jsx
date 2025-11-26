import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config";

export default function DashboardPage() {
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchToday() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`${API_BASE_URL}/api/dashboard/today`);
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const data = await res.json();
        setToday(data);
      } catch (err) {
        console.error(err);
        setError("Could not load dashboard data.");
      } finally {
        setLoading(false);
      }
    }

    fetchToday();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50 p-6">
        <p className="text-slate-300">Loading dashboard…</p>
      </div>
    );
  }

  if (error || !today) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50 p-6">
        <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
        <p className="text-red-400 text-sm mb-2">{error}</p>
        <p className="text-slate-400 text-sm">
          Make sure the backend is running on port 8000.
        </p>
      </div>
    );
  }

  const remaining = today.calorieTarget - today.caloriesEaten;
  const remainingPercent = Math.max(
    0,
    Math.min(100, (today.caloriesEaten / today.calorieTarget) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-slate-400 text-sm">
          Quick overview of your day: calories, macros, and weight.
        </p>
      </div>

      {/* Top cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Calories today
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {today.caloriesEaten} /{" "}
            <span className="text-slate-400">{today.calorieTarget}</span>
          </p>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${remainingPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {remaining > 0
              ? `${remaining} kcal left for today`
              : `You’re over by ${Math.abs(remaining)} kcal`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Macros (g)
          </p>
          <div className="mt-3 space-y-1 text-sm">
            <p>
              <span className="text-slate-400">Protein:</span>{" "}
              <span className="font-semibold">{today.protein} g</span>
            </p>
            <p>
              <span className="text-slate-400">Carbs:</span>{" "}
              <span className="font-semibold">{today.carbs} g</span>
            </p>
            <p>
              <span className="text-slate-400">Fats:</span>{" "}
              <span className="font-semibold">{today.fats} g</span>
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Current weight
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {today.weight}
            <span className="text-base font-normal text-slate-400"> kg</span>
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Weekly trend graph coming soon.
          </p>
        </div>
      </div>

      {/* Bottom section stays same as before */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-2">Today&apos;s focus</h2>
          <p className="text-sm text-slate-300 mb-3">
            Once the AI is connected, this box will show a daily summary like:
            &quot;Stay under {today.calorieTarget} kcal, aim for 130g protein,
            and hit 8k steps.&quot;
          </p>
          <ul className="text-sm text-slate-300 list-disc list-inside space-y-1">
            <li>Log all meals in the Meals tab</li>
            <li>Update your weight in the Weight tab</li>
            <li>Generate a plan in AI Plans</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-2">Coming next</h2>
          <p className="text-sm text-slate-300 mb-3">
            We&apos;ll add a real progress chart here using your logged data:
          </p>
          <ul className="text-sm text-slate-300 list-disc list-inside space-y-1">
            <li>7-day calorie average</li>
            <li>Weight trend line</li>
            <li>Projected date to reach goal weight</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
