import { useParams } from "react-router-dom";

export default function ListPage() {
  // the list id comes from the url, /lists/:projectId
  const { projectId } = useParams();

  return (
    <section className="panel p-6">
      <h1 className="neon-title text-2xl">List</h1>
      <p className="mt-2 text-cyan-100/70">Restaurants for list {projectId} will show up here.</p>
    </section>
  );
}
