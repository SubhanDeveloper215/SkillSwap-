import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wrap any private page: if there's no logged-in user, send to /login.
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <p style={{ padding: 20 }}>Loading...</p>;
  return user ? children : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
