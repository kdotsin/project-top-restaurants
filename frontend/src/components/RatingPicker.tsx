import { useState } from "react";
import api, { getErrorMessage } from "../api.ts";
import type { Task } from "../types/types.ts";

export default function RatingPicker({ task, onUpdated }: { task: Task; onUpdated: (task: Task) => void }) {
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // null clears the rating on the server
  async function saveRating(rating: number | null) {
    setError("");
    setSaving(true);
    try {
      const response = await api.put<Task>(`/tasks/${task._id}`, { rating });
      onUpdated(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const stars = [1, 2, 3, 4, 5];

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1">
        {stars.map((star) => {
          let starClass = "text-cyan-100/20 hover:text-neon/70";
          if (task.rating && star <= task.rating) {
            starClass = "text-neon text-shadow-[0_0_8px_rgb(0_229_255/0.8)]";
          }
          return (
            <button
              key={star}
              type="button"
              className={`cursor-pointer px-1 text-3xl transition disabled:cursor-not-allowed ${starClass}`}
              onClick={() => saveRating(star)}
              disabled={saving}
              aria-label={`Rate ${star} out of 5`}
            >
              ★
            </button>
          );
        })}
        {task.rating && (
          <button
            type="button"
            className="ml-2 cursor-pointer text-xs tracking-widest text-cyan-100/60 uppercase hover:text-ember"
            onClick={() => saveRating(null)}
            disabled={saving}
          >
            Clear
          </button>
        )}
      </div>
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  );
}
