import { Link, useParams } from "react-router-dom";
import useFetch from "../hooks/useFetch.ts";
import type { Task } from "../types/types.ts";
import RatingPicker from "../components/RatingPicker.tsx";
import NoteForm from "../components/NoteForm.tsx";
import NoteItem from "../components/NoteItem.tsx";

export default function RestaurantPage() {
  // the restaurant id comes from the url, /restaurants/:taskId
  const { taskId } = useParams();
  const { data: task, loading, error, setData } = useFetch<Task>(`/tasks/${taskId}`);

  // rating and note changes all send back the updated restaurant, so we just show that
  function handleUpdated(updated: Task) {
    setData(updated);
  }

  if (loading) {
    return <p className="muted">Loading restaurant...</p>;
  }

  if (error || !task) {
    return (
      <section className="flex flex-col gap-4">
        <p className="error-text" role="alert">{error || "Restaurant not found"}</p>
        <Link to="/" className="text-neon hover:underline">Back to my lists</Link>
      </section>
    );
  }

  // newest notes first, copied so we don't change the original array
  const notes = [...task.notes].reverse();

  return (
    <section className="flex flex-col gap-6">
      <Link to={`/lists/${task.project}`} className="text-sm text-neon hover:underline">&larr; Back to list</Link>

      <div className="panel flex flex-col gap-4 p-6">
        <div>
          <h1 className="neon-title text-2xl break-words">{task.name}</h1>
          {task.address && <p className="muted mt-2 break-words">{task.address}</p>}
        </div>

        <div>
          <h2 className="field-label mb-1">My Rating</h2>
          <RatingPicker task={task} onUpdated={handleUpdated} />
        </div>
      </div>

      <div className="panel flex flex-col gap-4 p-6">
        <h2 className="neon-title text-lg">Notes</h2>
        <NoteForm taskId={task._id} onUpdated={handleUpdated} />

        {notes.length === 0 && <p className="muted">No notes yet.</p>}

        {notes.length > 0 && (
          <ul className="flex flex-col gap-3">
            {notes.map((note) => (
              <NoteItem key={note._id} note={note} taskId={task._id} onUpdated={handleUpdated} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
