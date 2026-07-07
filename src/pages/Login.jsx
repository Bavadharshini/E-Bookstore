import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Loader2, LogIn, UserPlus } from "lucide-react";

/**
 * Login page – shown to unauthenticated users.
 * Tabs: Login | Sign Up
 * Admin sign-in available on the Login tab only.
 */
export default function Login() {
  const { loginWithRedirect, isAuthenticated, isLoading, user } = useAuth0();
  const navigate = useNavigate();
  const [tab, setTab] = useState("login"); // "login" | "signup"

  // After successful OAuth callback, redirect to the right page.
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const roles = user?.["https://bookworm/roles"] ?? [];
      const isAdmin = roles.includes(import.meta.env.VITE_AUTH0_ADMIN_ROLE ?? "admin");
      navigate(isAdmin ? "/admin" : "/", { replace: true });
    }
  }, [isLoading, isAuthenticated, user, navigate]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-[#0f0f1a]">
        <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    );
  }

  const handleLogin = () =>
    loginWithRedirect({ appState: { returnTo: "/" } });

  const handleSignUp = () =>
    loginWithRedirect({
      appState: { returnTo: "/" },
      authorizationParams: { screen_hint: "signup" },
    });

  const handleAdminLogin = () =>
    loginWithRedirect({
      appState: { returnTo: "/admin" },
      authorizationParams: { prompt: "login" },
    });

  return (
    <div className="flex-1 flex items-center justify-center min-h-screen bg-[#0f0f1a] px-4">
      {/* <div className="w-full max-w-sm"> */}

        {/* Card */}
        <div className="bg-[#1a1a2e] border border-[#2e2e4a] rounded-2xl overflow-hidden shadow-xl">

          {/* Logo */}
          <div className="flex flex-col items-center gap-2 pt-8 pb-6 px-8">
            <div className="flex items-center gap-2 text-white font-bold text-xl">
              <BookOpen className="w-6 h-6 text-purple-400" />
              <span>Book Worm</span>
            </div>
            <p className="text-gray-400 text-sm text-center mt-1">
              {tab === "login"
                ? "Welcome back — Discover your next magic portal."
                : "Create an account and start reading."}
            </p>
          </div>

          {/* Tab switcher */}
       

          {/* Tab content */}
          <div className="px-8 py-4 flex flex-col gap-4">
              <>
                {/* Customer login */}
                <button
                  onClick={handleLogin}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-2.5 rounded-lg transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In
                </button>
                

                <p className="text-gray-600 text-xs text-center pt-1">
                  Don't have an account?{" "}
                  <button
                    onClick={handleSignUp}
                    className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                  >
                    Sign up free
                  </button>
                </p>
              </>
            

          </div>

          {/* Footer note */}
          <div className="px-8 pb-6 text-center">
            <p className="text-gray-600 text-[11px]">
              Authentication powered by Auth0.
              Your credentials are never stored locally.
            </p>
          </div>

        </div>
      {/* </div> */}
    </div>
  );
}
