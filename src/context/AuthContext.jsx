/**
 * AuthContext – thin wrapper around @auth0/auth0-react that adds role helpers.
 *
 * Auth0 Action (set in your tenant) must attach roles to the token:
 *   exports.onExecutePostLogin = async (event, api) => {
 *     const ns = 'https://bookworm/roles';
 *     api.idToken.setCustomClaim(ns, event.authorization.roles);
 *     api.accessToken.setCustomClaim(ns, event.authorization.roles);
 *   };
 */
import { createContext, useContext } from "react";
import { useAuth0 } from "@auth0/auth0-react";

const ROLES_CLAIM = "https://bookworm/roles";
const ADMIN_ROLE   = import.meta.env.VITE_AUTH0_ADMIN_ROLE ?? "admin";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const auth0 = useAuth0();

  /** Roles array extracted from the ID-token custom claim. */
  const roles = auth0.user?.[ROLES_CLAIM] ?? [];

  const isAdmin    = roles.includes(ADMIN_ROLE);
  const isCustomer = auth0.isAuthenticated && !isAdmin;

  return (
    <AuthContext.Provider value={{ ...auth0, roles, isAdmin, isCustomer }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Use everywhere instead of useAuth0() so you also get `isAdmin`, `isCustomer`, `roles`. */
export const useAuth = () => useContext(AuthContext);
