import useFetch from "../hooks/useFetch.ts";
import type { Project } from "../types/types.ts";
import CreateListForm from "../components/CreateListForm.tsx";
import ListCard from "../components/ListCard.tsx";

export default function Dashboard() {
  const { data: projects, loading, error, setData } = useFetch<Project[]>("/projects");

  // show the new list first without loading everything again
  function addProject(project: Project) {
    let current: Project[] = [];
    if (projects) {
      current = projects;
    }
    setData([project, ...current]);
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="neon-title text-2xl">My Lists</h1>

      <CreateListForm onCreated={addProject} />

      {loading && <p className="muted">Loading your lists...</p>}

      {error && <p className="error-text" role="alert">{error}</p>}

      {!loading && !error && projects && projects.length === 0 && (
        <p className="panel muted p-6 text-center">No lists yet. Create your first one above.</p>
      )}

      {projects && projects.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ListCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
