import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Budgets from "./pages/Budgets";
import Goals from "./pages/Goals";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Categories from "./pages/Categories";
import AddTransaction from "./pages/AddTransaction";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* 1. La ruta raíz ahora es PÚBLICA (Landing) */}
      <Route path="/" element={<Landing />} />

      {/* 2. Login sigue igual */}
      <Route path="/login" element={<Login />} />

      {/* 3. Rutas PROTEGIDAS (Ahora Dashboard tiene su propia URL) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/categories"
        element={
          <ProtectedRoute>
            <Categories />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add"
        element={
          <ProtectedRoute>
            <AddTransaction />
          </ProtectedRoute>
        }
      />
      <Route
        path="/budgets"
        element={
          <ProtectedRoute>
            <Budgets />
          </ProtectedRoute>
        }
      />
      <Route
        path="/goals"
        element={
          <ProtectedRoute>
            <Goals />
          </ProtectedRoute>
        }
      />

      <Route
        path="*"
        element={
          <h1 className="text-white text-center mt-10">404 - No encontrado</h1>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
