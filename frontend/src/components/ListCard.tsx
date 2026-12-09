import { Link } from "react-router-dom";
import type { Project } from "../types/types.ts";

export default function ListCard({ project }: { project: Project }) {
  return (
    <Link to={`/lists/${project._id}`} className="card">
      <h2 className="font-display text-lg tracking-wider text-neon uppercase">{project.name}</h2>
      {project.description && <p className="muted mt-1 text-sm">{project.description}</p>}
    </Link>
  );
}
