import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-slate-50">
      <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
        CutCoach
      </h1>
      <p className="text-slate-300 mb-8 text-center max-w-md">
        Your AI-powered weight loss assistant. Track calories, monitor progress,
        and get smart meal & workout plans tailored to you.
      </p>
      <div className="flex gap-4">
        <Link
          to="/login"
          className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 font-semibold"
        >
          Log in
        </Link>
        <Link
          to="/login"
          className="px-5 py-2 rounded-lg border border-slate-500 hover:border-slate-300"
        >
          Sign up
        </Link>
      </div>
    </div>
  );
}

