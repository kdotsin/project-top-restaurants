import { useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api.ts";
import type { Task } from "../types/types.ts";
import RatingStars from "./RatingStars.tsx";

export default function RestaurantCard({ task, onRemoved }: { task: Task; onRemoved: (taskId: string) => void }) {
  const [removing, setRemoving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  async function handleRemove() {
    if (!window.confirm(`Remove ${task.name} from this list?`)) {
      return;
    }

    setError("");
    setRemoving(true);
    try {
      await api.delete(`/tasks/${task._id}`);
      onRemoved(task._id);
    } catch (err) {
      setError(getErrorMessage(err));
      setRemoving(false);
    }
  }

  return (
    <article className="card flex flex-col gap-3">
      <div className="min-w-0">
        <Link to={`/restaurants/${task._id}`} className="font-display text-base tracking-wider text-neon uppercase hover:underline">
          {task.name}
        </Link>
        {task.address && <p className="muted mt-1 text-sm break-words">{task.address}</p>}
      </div>

      <RatingStars rating={task.rating} />

      {error && <p className="error-text" role="alert">{error}</p>}

      <div className="mt-auto flex flex-wrap gap-2">
        <Link to={`/restaurants/${task._id}`} className="btn-neon px-3 py-1 text-xs">
          Open
        </Link>
        <button type="button" className="btn-danger px-3 py-1 text-xs" onClick={handleRemove} disabled={removing}>
          {removing ? "Removing..." : "Remove"}
        </button>
      </div>
    </article>
  );
}
