import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth(); // Usamos nuestro hook para ver si hay usuario

  if (!user) {
    // Si no hay usuario, REDIRIGIR al login
    return <Navigate to="/login" />;
  }

  // Si hay usuario, mostrar el contenido secreto (Dashboard)
  return children;
};

export default ProtectedRoute;
