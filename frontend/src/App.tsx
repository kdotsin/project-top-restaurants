import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import AuthContext from "./context/AuthContext.ts";
import type { User, AuthResponse } from "./types/types.ts";
import Navbar from "./components/Navbar.tsx";
import Login from "./pages/Login.tsx";
import Register from "./pages/Register.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import ListPage from "./pages/ListPage.tsx";

function App() {
  // start with the token saved from last time, if there is one
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(null);

  function login(data: AuthResponse) {
    localStorage.setItem("token", data.token);
    setToken(data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/lists/:projectId" element={<ListPage />} />
        </Routes>
      </main>
    </AuthContext.Provider>
  );
}

export default App;
