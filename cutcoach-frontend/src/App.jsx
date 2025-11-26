import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import MealsPage from "./pages/MealsPage.jsx";
import WeightPage from "./pages/WeightPage.jsx";
import AIPlansPage from "./pages/AIPlansPage.jsx";
import AppLayout from "./components/AppLayout.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* public pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* protected area layout (we'll add real auth later) */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/meals" element={<MealsPage />} />
          <Route path="/weight" element={<WeightPage />} />
          <Route path="/ai-plans" element={<AIPlansPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

