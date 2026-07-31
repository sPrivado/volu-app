import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Faq = lazy(() => import("./pages/Faq"));
const Beta = lazy(() => import("./pages/Beta"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Categories = lazy(() => import("./pages/Categories"));
const AddTransaction = lazy(() => import("./pages/AddTransaction"));
const Budgets = lazy(() => import("./pages/Budgets"));
const Goals = lazy(() => import("./pages/Goals"));
const Recurring = lazy(() => import("./pages/Recurring"));

function PageLoader() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-volu-paper">
      <Loader2 className="w-8 h-8 animate-spin text-volu-emerald" />
    </div>
  );
}

function LazyPage({ children }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

function Guard({ children }) {
  return (
    <ProtectedRoute>
      <LazyPage>{children}</LazyPage>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/register"
        element={<Navigate to="/login?mode=register" replace />}
      />
      <Route
        path="/signup"
        element={<Navigate to="/login?mode=register" replace />}
      />
      <Route
        path="/privacy"
        element={
          <LazyPage>
            <Privacy />
          </LazyPage>
        }
      />
      <Route
        path="/terms"
        element={
          <LazyPage>
            <Terms />
          </LazyPage>
        }
      />
      <Route
        path="/faq"
        element={
          <LazyPage>
            <Faq />
          </LazyPage>
        }
      />
      <Route
        path="/beta"
        element={
          <LazyPage>
            <Beta />
          </LazyPage>
        }
      />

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
