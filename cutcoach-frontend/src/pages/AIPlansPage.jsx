import { useState } from "react";

export default function AIPlansPage() {
  const [goalType, setGoalType] = useState("fat-loss");
  const [calories, setCalories] = useState("1800");
  const [notes, setNotes] = useState("");
  const [plan, setPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  function handleGenerate(e) {
    e.preventDefault();
    setIsGenerating(true);

    // later this will call the backend AI endpoint
    setTimeout(() => {
      const mockPlan = {
        calories: Number(calories),
        goalType,
        meals: [
          {
            name: "High-protein oats",
            time: "Breakfast",
            details: "Rolled oats, whey protein, berries, almond milk.",
          },
          {
            name: "Chicken rice bowl",
            time: "Lunch",
            details: "Chicken breast, basmati rice, mixed veggies, olive oil.",
          },
          {
            name: "Greek yogurt bowl",
            time: "Snack",
            details: "0% Greek yogurt, honey, walnuts.",
          },
          {
            name: "Lean beef & veg",
            time: "Dinner",
            details: "Lean ground beef, potatoes, green beans.",
          },
        ],
        workout: {
          daysPerWeek: 4,
          split: "Upper / Lower / Upper / Lower",
          notes:
            goalType === "fat-loss"
              ? "Focus on progressive overload + 8-10k steps daily."
              : "Increase weight week by week, keep protein high.",
        },
      };

      setPlan(mockPlan);
      setIsGenerating(false);
    }, 700); // fake delay for now
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">AI Plans</h1>
        <p className="text-slate-400 text-sm">
          Describe your goal and let CutCoach generate a meal & workout plan
          tailored to your calories.
        </p>
      </div>

      {/* Form + result */}
      <div className="grid gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Form */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-3">Tell CutCoach your goal</h2>
          <form className="space-y-4" onSubmit={handleGenerate}>
            <div>
              <label className="block text-sm mb-1">Goal</label>
              <select
                value={goalType}
                onChange={(e) => setGoalType(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                           focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="fat-loss">Fat loss / cutting</option>
                <option value="recomp">Body recomposition</option>
                <option value="muscle-gain">Muscle gain / bulking</option>
              </select>
            </div>

            <div>
              <label className="block text-sm mb-1">
                Daily calorie target (kcal)
              </label>
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                           focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="e.g. 1800"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">
                Extra notes for the AI{" "}
                <span className="text-slate-500 text-xs">(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 rounded-md bg-slate-950 border border-slate-700
                           focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm resize-none"
                placeholder="e.g. No pork, prefer simple foods, I train 4x/week..."
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 font-semibold disabled:opacity-60"
            >
              {isGenerating ? "Generating..." : "Generate plan"}
            </button>
          </form>
        </div>

        {/* Result */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <h2 className="text-lg font-semibold mb-3">Your plan</h2>
          {!plan ? (
            <p className="text-sm text-slate-400">
              Fill out the form and click &quot;Generate plan&quot; to see an
              example plan. Later this will come from the AI backend.
            </p>
          ) : (
            <div className="space-y-4 text-sm">
              <p className="text-slate-300">
                Goal:{" "}
                <span className="font-semibold">
                  {plan.goalType === "fat-loss"
                    ? "Fat loss / cutting"
                    : plan.goalType === "recomp"
                    ? "Body recomposition"
                    : "Muscle gain / bulking"}
                </span>
                {" · "}
                {plan.calories} kcal/day target
              </p>

              <div>
                <h3 className="font-semibold mb-1">Meals</h3>
                <ul className="space-y-2">
                  {plan.meals.map((meal, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
                    >
                      <p className="text-xs uppercase tracking-wide text-slate-400">
                        {meal.time}
                      </p>
                      <p className="font-medium">{meal.name}</p>
                      <p className="text-slate-400 text-xs mt-1">
                        {meal.details}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-1">Workout</h3>
                <p className="text-slate-300 mb-1">
                  {plan.workout.daysPerWeek} days / week · {plan.workout.split}
                </p>
                <p className="text-slate-400 text-xs">{plan.workout.notes}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
