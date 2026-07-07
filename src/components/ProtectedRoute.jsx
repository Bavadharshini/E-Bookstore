import { useAuth0 } from "@auth0/auth0-react";
import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

/**
 * ProtectedRoute – enforces authentication and optional role requirements.
 *
 * Props:
 *   requireAdmin  {boolean}  When true, also requires the `admin` role.
 *   adminOnly     {boolean}  Same as requireAdmin (alias kept for clarity).
 *   customerOnly  {boolean}  When true, redirects admins to /admin.
 *   children      {ReactNode}
 */
export default function ProtectedRoute({
  children,
  requireAdmin  = false,
  customerOnly  = false,
}) {
  const { isAuthenticated, isLoading } = useAuth0();
  const { isAdmin } = useAuth();

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    );
  }

  // Not logged in → go to login
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // Admin trying to access a customer-only route → go to admin dashboard
  if (customerOnly && isAdmin) return <Navigate to="/admin" replace />;

  // Customer trying to access admin-only route → go to catalogue
  if (requireAdmin && !isAdmin) return <Navigate to="/" replace />;

  return children;
}
