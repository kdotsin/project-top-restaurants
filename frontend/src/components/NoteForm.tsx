import React, { useState } from "react";
import api, { getErrorMessage } from "../api.ts";
import type { Task } from "../types/types.ts";

export default function NoteForm({ taskId, onUpdated }: { taskId: string; onUpdated: (task: Task) => void }) {
  const [text, setText] = useState<string>("");
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (text.trim() === "") {
      setError("Write something first");
      return;
    }

    setError("");
    setSaving(true);
    try {
      // the server sends back the whole restaurant with the new note in it
      const response = await api.post<Task>(`/tasks/${taskId}/notes`, { text });
      onUpdated(response.data);
      setText("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
      <textarea
        className="input min-h-24"
        placeholder="What did you order? Would you go back?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="New note"
      />
      {error && <p className="error-text" role="alert">{error}</p>}
      <button type="submit" className="btn-neon self-start" disabled={saving}>
        {saving ? "Adding..." : "Add Note"}
      </button>
    </form>
  );
}
