// client/src/components/AuthProvider.jsx
import { useCallback, useMemo, useState } from "react";
import { AuthContext } from "../lib/auth-context";
import {
  clearToken,
  clearUser,
  getToken,
  getUser,
  saveToken,
  saveUser,
} from "../lib/auth";

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => ({
    token: getToken(),
    user: getUser(),
  }));

  const signIn = useCallback((token, user) => {
    saveToken(token);
    saveUser(user);
    setAuth({ token, user });
  }, []);

  const signOut = useCallback(() => {
    clearToken();
    clearUser();
    setAuth({ token: null, user: null });
  }, []);

  const value = useMemo(
    () => ({
      token: auth.token,
      user: auth.user,
      isSignedIn: Boolean(auth.token && auth.user),
      signIn,
      signOut,
    }),
    [auth, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
