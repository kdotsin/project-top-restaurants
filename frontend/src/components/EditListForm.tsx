import React, { useState } from "react";
import api, { getErrorMessage } from "../api.ts";
import type { Project } from "../types/types.ts";

export default function EditListForm({
  project,
  onSaved,
  onCancel,
}: {
  project: Project;
  onSaved: (project: Project) => void;
  onCancel: () => void;
}) {
  // start the inputs with the list's current values
  const [name, setName] = useState<string>(project.name);
  const [description, setDescription] = useState<string>(project.description);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (name.trim() === "") {
      setError("A list needs a name");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const response = await api.put<Project>(`/projects/${project._id}`, { name, description });
      onSaved(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <label className="field-label">
        List name
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field-label">
        Description
        <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>

      {error && <p className="error-text" role="alert">{error}</p>}

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-neon" disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>
        <button type="button" className="btn-neon border-neon/40 text-cyan-100/70" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
