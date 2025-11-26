import { useEffect, useState } from "react";
import { API_BASE_URL } from "../config";

export default function WeightPage() {
  const [entries, setEntries] = useState([]);
  const [date, setDate] = useState("");
  const [weight, setWeight] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Fetch weights on mount
  useEffect(() => {
    async function fetchWeights() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE_URL}/api/weights`);
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = await res.json();
        setEntries(data);
      } catch (err) {
        console.error(err);
        setError("Could not load weight history. Make sure backend is running.");
      } finally {
        setLoading(false);
      }
    }

    fetchWeights();
  }, []);

  const sortedEntries = [...entries].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const startWeight = sortedEntries[0]?.weight ?? null;
  const currentWeight = sortedEntries[sortedEntries.length - 1]?.weight ?? null;
  const diff =
    startWeight !== null && currentWeight !== null
      ? currentWeight - startWeight
      : null;

  async function handleAdd(e) {
    e.preventDefault();
    if (!date || !weight) return;

    try {
      setSaving(true);
      const res = await fetch(`${API_BASE_URL}/api/weights`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          weight: Number(weight),
        }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const newEntry = await res.json();
      setEntries((prev) => [...prev, newEntry]);
      setDate("");
      setWeight("");
    } catch (err) {
      console.error(err);
      setError("Could not save weight entry.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    try {
      await fetch(`${API_BASE_URL}/api/weights/${id}`, {
        method: "DELETE",
      });
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error(err);
      setError("Could not delete weight entry.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-50 p-6">
        <h1 className="text-3xl font-bold mb-4">Weight</h1>
        <p className="text-slate-300 text-sm">Loading weight history…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Weight</h1>
        <p className="text-slate-400 text-sm">
          Log your weight and keep track of your trend over time.
        </p>
        {error && <p className="text-xs text-red-400">{error}</p>}
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Starting weight
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {startWeight !== null ? `${startWeight.toFixed(1)} kg` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Current weight
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {currentWeight !== null ? `${currentWeight.toFixed(1)} kg` : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Change
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {diff === null
              ? "—"
              : diff === 0
              ? "No change"
              : diff < 0
              ? `${diff.toFixed(1)} kg (loss)`
              : `+${diff.toFixed(1)} kg (gain)`}
          </p>
        </div>
      </div>

      {/* Form + table */}
      <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Log weight form */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-3">Log weight</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-sm mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                           focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                           focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. 102.3"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 font-semibold disabled:opacity-60"
            >
              {saving ? "Saving…" : "Add entry"}
            </button>
          </form>
        </div>

        {/* Table of entries */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-3">History</h2>
          {sortedEntries.length === 0 ? (
            <p className="text-sm text-slate-400">
              No entries yet. Start by logging your current weight.
            </p>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="sticky top-0 bg-slate-900">
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-4">Date</th>
                    <th className="py-2 pr-4">Weight (kg)</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedEntries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-slate-800/70 last:border-b-0"
                    >
                      <td className="py-2 pr-4">{entry.date}</td>
                      <td className="py-2 pr-4">
                        {entry.weight.toFixed(1)}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          onClick={() => handleDelete(entry.id)}
                          className="text-xs text-slate-400 hover:text-red-400"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
