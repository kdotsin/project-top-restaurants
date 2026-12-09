import React, { useState } from "react";
import api, { getErrorMessage } from "../api.ts";
import type { Project } from "../types/types.ts";

export default function CreateListForm({ onCreated }: { onCreated: (project: Project) => void }) {
  const [name, setName] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (name.trim() === "") {
      setError("Give your list a name");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await api.post<Project>("/projects", { name, description });
      onCreated(response.data);
      // clear the form for the next list
      setName("");
      setDescription("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="panel flex flex-col gap-4 p-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <label className="field-label flex-1">
          List name
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Date night spots" />
        </label>
        <label className="field-label flex-1">
          Description (optional)
          <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <button type="submit" className="btn-neon" disabled={loading}>
          {loading ? "Creating..." : "Create List"}
        </button>
      </div>
      {error && <p className="error-text" role="alert">{error}</p>}
    </form>
  );
}
