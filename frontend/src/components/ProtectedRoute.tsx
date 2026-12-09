import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import AuthContext from "../context/AuthContext.ts";

// only shows the page when logged in, otherwise sends the visitor to log in
export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
