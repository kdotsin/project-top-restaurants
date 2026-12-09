import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AuthContext from "./context/AuthContext.ts";
import useFetch from "./hooks/useFetch.ts";
import type { User, AuthResponse } from "./types/types.ts";
import Navbar from "./components/Navbar.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import Login from "./pages/Login.tsx";
import Register from "./pages/Register.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import ListPage from "./pages/ListPage.tsx";
import RestaurantPage from "./pages/RestaurantPage.tsx";
import Account from "./pages/Account.tsx";

function App() {
  // start with the token saved from last time, if there is one
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  // after a page refresh we only have the token, so ask the server who it belongs to.
  // an expired token gets a 401, and api.ts sends the user to log in
  let meUrl = null;
  if (token) {
    meUrl = "/users/me";
  }
  const { data: me } = useFetch<User>(meUrl);

  // the user from logging in is newest, otherwise use the one loaded from /me
  const user = loggedInUser ?? me;

  function login(data: AuthResponse) {
    localStorage.setItem("token", data.token);
    setToken(data.token);
    setLoggedInUser(data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setLoggedInUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/lists/:projectId" element={<ProtectedRoute><ListPage /></ProtectedRoute>} />
          <Route path="/restaurants/:taskId" element={<ProtectedRoute><RestaurantPage /></ProtectedRoute>} />
          <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
          {/* any unknown address goes back to the dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </AuthContext.Provider>
  );
}

export default App;
