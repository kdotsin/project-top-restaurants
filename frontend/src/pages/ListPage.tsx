import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { getErrorMessage } from "../api.ts";
import useFetch from "../hooks/useFetch.ts";
import type { Project } from "../types/types.ts";
import EditListForm from "../components/EditListForm.tsx";

export default function ListPage() {
  // the list id comes from the url, /lists/:projectId
  const { projectId } = useParams();
  const navigate = useNavigate();

  const { data: project, loading, error, setData } = useFetch<Project>(`/projects/${projectId}`);

  const [editing, setEditing] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string>("");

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
    </section>
  );
}
