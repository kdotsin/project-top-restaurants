import React from "react";
import type { User, AuthResponse } from "../types/types.ts";

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (data: AuthResponse) => void;
  logout: () => void;
}

// the real values come from App.tsx, these defaults are only used outside the provider
const AuthContext = React.createContext<AuthContextValue>({
  user: null,
  token: null,
  login: () => {},
  logout: () => {},
});

export default AuthContext;
