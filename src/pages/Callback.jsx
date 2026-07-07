import { useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

/**
 * Callback – Auth0 redirects here after the OAuth flow.
 * Renders a spinner while the SDK exchanges the code for tokens,
 * then redirects to the originally requested URL (appState.returnTo).
 */
export default function Callback() {
  const { isLoading, error, isAuthenticated, user } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const roles = user?.["https://bookworm/roles"] ?? [];
      const isAdmin = roles.includes(import.meta.env.VITE_AUTH0_ADMIN_ROLE ?? "admin");
      navigate(isAdmin ? "/admin" : "/", { replace: true });
    }
  }, [isLoading, isAuthenticated, user, navigate]);

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-[#0f0f1a] flex-col gap-4">
        <p className="text-red-400 text-sm">Authentication error: {error.message}</p>
        <button
          onClick={() => navigate("/login", { replace: true })}
          className="text-blue-400 text-sm underline"
        >
          Back to login
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center min-h-screen bg-[#0f0f1a]">
      <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
    </div>
  );
}
