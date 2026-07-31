import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Faq from "./pages/Faq";
import ProtectedRoute from "./components/ProtectedRoute";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Categories = lazy(() => import("./pages/Categories"));
const AddTransaction = lazy(() => import("./pages/AddTransaction"));
const Budgets = lazy(() => import("./pages/Budgets"));
const Goals = lazy(() => import("./pages/Goals"));
const Recurring = lazy(() => import("./pages/Recurring"));

function PageLoader() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-volu-paper">
      <Loader2 className="w-8 h-8 animate-spin text-volu-emerald" />
    </div>
  );
}

function Guard({ children }) {
  return (
    <ProtectedRoute>
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Login />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/faq" element={<Faq />} />

      <Route
        path="/dashboard"
        element={
          <Guard>
            <Dashboard />
          </Guard>
        }
      />
      <Route
        path="/categories"
        element={
          <Guard>
            <Categories />
          </Guard>
        }
      />
      <Route
        path="/add"
        element={
          <Guard>
            <AddTransaction />
          </Guard>
        }
      />
      <Route
        path="/budgets"
        element={
          <Guard>
            <Budgets />
          </Guard>
        }
      />
      <Route
        path="/goals"
        element={
          <Guard>
            <Goals />
          </Guard>
        }
      />
      <Route
        path="/recurring"
        element={
          <Guard>
            <Recurring />
          </Guard>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
