import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();         // stop page reload
    // TODO: later call backend to log in
    navigate("/dashboard");     // go to dashboard for now
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-slate-50">
      <div className="w-full max-w-md bg-slate-800/70 rounded-xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold mb-6 text-center">Log in to CutCoach</h2>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input
              type="email"
              className="w-full px-3 py-2 rounded-md bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              className="w-full px-3 py-2 rounded-md bg-slate-900 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 font-semibold"
          >
            Log in
          </button>
        </form>
      </div>
    </div>
  );
}
