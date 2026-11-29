import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Only logged-in users can see this page
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-message">Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

// Logged-in users don't need to see login/register again
export function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-message">Loading...</div>;
  return user ? <Navigate to="/" replace /> : children;
}
