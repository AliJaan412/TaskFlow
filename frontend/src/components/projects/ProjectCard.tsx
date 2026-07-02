import { Link } from 'react-router-dom';
import type { Project } from '../../types';

interface ProjectCardProps {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <Link to={`/projects/${project.id}`} className="flex-1">
        <h3 className="text-base font-semibold text-slate-900">{project.name}</h3>
        {project.description && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-500">{project.description}</p>
        )}
        <p className="mt-3 text-xs font-medium text-indigo-600">
          {project.taskCount} {project.taskCount === 1 ? 'task' : 'tasks'}
        </p>
      </Link>
      <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3 text-sm">
        <button
          type="button"
          onClick={onEdit}
          className="rounded-md px-2 py-1 font-medium text-slate-600 hover:bg-slate-100"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="rounded-md px-2 py-1 font-medium text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
