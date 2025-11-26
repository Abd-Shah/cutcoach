import { Link, Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      {/* Top nav */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
          <Link to="/dashboard" className="text-xl font-bold">
            CutCoach
          </Link>
          <nav className="flex gap-4 text-sm">
            <Link to="/dashboard" className="hover:text-emerald-400">
              Dashboard
            </Link>
            <Link to="/meals" className="hover:text-emerald-400">
              Meals
            </Link>
            <Link to="/weight" className="hover:text-emerald-400">
              Weight
            </Link>
            <Link to="/ai-plans" className="hover:text-emerald-400">
              AI Plans
            </Link>
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
