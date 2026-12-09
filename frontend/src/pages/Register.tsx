import React, { useContext, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api.ts";
import AuthContext from "../context/AuthContext.ts";
import type { AuthResponse } from "../types/types.ts";

export default function Register() {
  const { login, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  // one handler for all three inputs, the input's name says which field to update
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // same rule as the backend, checked here so the user gets a quick answer
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await api.post<AuthResponse>("/users/register", form);
      login(response.data);
      navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // already logged in, no need to see this page
  if (token) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="panel mx-auto max-w-md p-6">
      <h1 className="neon-title text-2xl">Register</h1>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="field-label">
          Username
          <input className="input" name="username" value={form.username} onChange={handleChange} required />
        </label>
        <label className="field-label">
          Email
          <input className="input" type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>
        <label className="field-label">
          Password
          <input className="input" type="password" name="password" value={form.password} onChange={handleChange} required />
        </label>

        {error && <p className="error-text" role="alert">{error}</p>}

        <button type="submit" className="btn-neon" disabled={loading}>
          {loading ? "Working..." : "Create Account"}
        </button>
      </form>

      <p className="mt-4 text-sm text-cyan-100/70">
        Already have an account? <Link to="/login" className="text-neon hover:underline">Log in</Link>
      </p>
    </section>
  );
}
