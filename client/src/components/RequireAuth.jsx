// client/src/components/RequireAuth.jsx
//
// Route guard: renders its children only for a signed-in user and
// sends everyone else to /login.
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/auth-context";

export function RequireAuth({ children }) {
  const { isSignedIn } = useAuth();
  if (!isSignedIn) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
