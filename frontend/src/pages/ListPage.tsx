import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api.ts";
import useFetch from "../hooks/useFetch.ts";
import type { Project, Task } from "../types/types.ts";
import EditListForm from "../components/EditListForm.tsx";
import RestaurantSearch from "../components/RestaurantSearch.tsx";
import RestaurantCard from "../components/RestaurantCard.tsx";

export default function ListPage() {
  // the list id comes from the url, /lists/:projectId
  const { projectId } = useParams();
  const navigate = useNavigate();

  const { data: project, loading, error, setData } = useFetch<Project>(`/projects/${projectId}`);

  const {
    data: tasks,
    loading: tasksLoading,
    error: tasksError,
    setData: setTasks,
  } = useFetch<Task[]>(`/projects/${projectId}/tasks`);

  const [editing, setEditing] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string>("");

  let currentTasks: Task[] = [];
  if (tasks) {
    currentTasks = tasks;
  }

  // the search uses these to show "Saved" instead of a Save button
  const savedPlaceIds: string[] = [];
  for (const task of currentTasks) {
    if (task.placeId) {
      savedPlaceIds.push(task.placeId);
    }
  }

  function addTask(task: Task) {
    setTasks([task, ...currentTasks]);
  }

  function removeTask(taskId: string) {
    const remaining = currentTasks.filter((task) => task._id !== taskId);
    setTasks(remaining);
  }

  function handleSaved(updated: Project) {
    setData(updated);
    setEditing(false);
  }

  async function handleDelete() {
    // deleting also removes every restaurant in the list, so ask first
    if (!window.confirm("Delete this list and all of its restaurants?")) {
      return;
    }

    setDeleteError("");
    setDeleting(true);
    try {
      await api.delete(`/projects/${projectId}`);
      navigate("/");
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      setDeleting(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading list...</p>;
  }

  if (error || !project) {
    return (
      <section className="flex flex-col gap-4">
        <p className="error-text" role="alert">{error || "List not found"}</p>
        <Link to="/" className="text-neon hover:underline">Back to my lists</Link>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <Link to="/" className="text-sm text-neon hover:underline">&larr; My lists</Link>

      <div className="panel p-6">
        {editing && (
          <EditListForm project={project} onSaved={handleSaved} onCancel={() => setEditing(false)} />
        )}

        {!editing && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="neon-title text-2xl break-words">{project.name}</h1>
              {project.description && <p className="muted mt-2">{project.description}</p>}
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <button type="button" className="btn-neon" onClick={() => setEditing(true)}>
                Edit
              </button>
              <button type="button" className="btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        )}

        {deleteError && <p className="error-text mt-4" role="alert">{deleteError}</p>}
      </div>

      <RestaurantSearch projectId={project._id} savedPlaceIds={savedPlaceIds} onSaved={addTask} />

      <h2 className="neon-title text-lg">Restaurants</h2>

      {tasksLoading && <p className="muted">Loading restaurants...</p>}

      {tasksError && <p className="error-text" role="alert">{tasksError}</p>}

      {!tasksLoading && !tasksError && currentTasks.length === 0 && (
        <p className="panel muted p-6 text-center">No restaurants yet. Search above to add some.</p>
      )}

      {currentTasks.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {currentTasks.map((task) => (
            <RestaurantCard key={task._id} task={task} onRemoved={removeTask} />
          ))}
        </div>
      )}
    </section>
  );
}
