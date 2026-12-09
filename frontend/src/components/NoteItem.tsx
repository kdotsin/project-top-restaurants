import { useState } from "react";
import api, { getErrorMessage } from "../api.ts";
import type { Note, Task } from "../types/types.ts";

export default function NoteItem({
  note,
  taskId,
  onUpdated,
}: {
  note: Note;
  taskId: string;
  onUpdated: (task: Task) => void;
}) {
  const [editing, setEditing] = useState<boolean>(false);
  const [text, setText] = useState<string>(note.text);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  function startEditing() {
    setText(note.text);
    setError("");
    setEditing(true);
  }

  async function handleSave() {
    if (text.trim() === "") {
      setError("A note can't be empty");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const response = await api.put<Task>(`/tasks/${taskId}/notes/${note._id}`, { text });
      onUpdated(response.data);
      setEditing(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this note?")) {
      return;
    }

    setError("");
    setSaving(true);
    try {
      const response = await api.delete<Task>(`/tasks/${taskId}/notes/${note._id}`);
      onUpdated(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  // only say "edited" when the note was changed after it was written
  let dateText = `Added ${new Date(note.createdAt).toLocaleDateString()}`;
  if (note.updatedAt !== note.createdAt) {
    dateText += ` · edited ${new Date(note.updatedAt).toLocaleDateString()}`;
  }

  return (
    <li className="flex flex-col gap-3 rounded border border-neon/20 p-4">
      {editing && (
        <textarea className="input min-h-24" value={text} onChange={(e) => setText(e.target.value)} aria-label="Edit note" />
      )}
      {!editing && <p className="break-words whitespace-pre-wrap text-cyan-50">{note.text}</p>}

      <p className="text-xs text-cyan-100/50">{dateText}</p>

      {error && <p className="error-text" role="alert">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {editing && (
          <>
            <button type="button" className="btn-neon px-3 py-1 text-xs" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
            <button type="button" className="btn-neon border-neon/40 px-3 py-1 text-xs text-cyan-100/70" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </>
        )}
        {!editing && (
          <>
            <button type="button" className="btn-neon px-3 py-1 text-xs" onClick={startEditing}>
              Edit
            </button>
            <button type="button" className="btn-danger px-3 py-1 text-xs" onClick={handleDelete} disabled={saving}>
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}
