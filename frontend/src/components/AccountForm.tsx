import React, { useContext, useState } from "react";
import api, { getErrorMessage } from "../api.ts";
import AuthContext from "../context/AuthContext.ts";
import type { AuthResponse, User } from "../types/types.ts";

export default function AccountForm({ user }: { user: User }) {
  const { login } = useContext(AuthContext);

  // start with the current values, the password stays empty unless they want a new one
  const [form, setForm] = useState({ username: user.username, email: user.email, password: "" });
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSuccess("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (form.password !== "" && form.password.length < 8) {
      setError("New password must be at least 8 characters");
      return;
    }

    // only send a password when one was typed, otherwise the old one stays
    const changes: { username: string; email: string; password?: string } = {
      username: form.username,
      email: form.email,
    };
    if (form.password !== "") {
      changes.password = form.password;
    }

    setError("");
    setSuccess("");
    setSaving(true);
    try {
      // the server sends a new token because the old one has the old username and email in it
      const response = await api.put<AuthResponse>("/users/me", changes);
      login(response.data);
      setForm({ ...form, password: "" });
      setSuccess("Account updated");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="panel flex flex-col gap-4 p-6" onSubmit={handleSubmit}>
      <h2 className="neon-title text-lg">Profile</h2>
      <label className="field-label">
        Username
        <input className="input" name="username" value={form.username} onChange={handleChange} required />
      </label>
      <label className="field-label">
        Email
        <input className="input" type="email" name="email" value={form.email} onChange={handleChange} required />
      </label>
      <label className="field-label">
        New password (leave empty to keep yours)
        <input className="input" type="password" name="password" value={form.password} onChange={handleChange} />
      </label>

      {error && <p className="error-text" role="alert">{error}</p>}
      {success && <p className="rounded border border-neon/60 bg-neon/10 px-3 py-2 text-sm text-neon" role="status">{success}</p>}

      <button type="submit" className="btn-neon self-start" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
