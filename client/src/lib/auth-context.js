// client/src/lib/auth-context.js
//
// The signed-in state shared by every component. AuthProvider
// (components/AuthProvider.jsx) supplies it; components read it with
// useAuth() instead of touching localStorage directly, so the NavBar
// re-renders the moment someone signs in or out.
import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) {
    throw new Error("useAuth() must be used inside <AuthProvider>.");
  }
  return value;
}
