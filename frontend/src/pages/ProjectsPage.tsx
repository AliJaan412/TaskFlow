import { useState } from 'react';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useProjectsQuery,
  useUpdateProjectMutation,
} from '../hooks/useProjects';
import { getErrorMessage } from '../api/client';
import type { Project } from '../types';

export function ProjectsPage() {
  const { data: projects, isLoading, isError, error } = useProjectsQuery();
  const createProject = useCreateProjectMutation();
  const updateProject = useUpdateProjectMutation();
  const deleteProject = useDeleteProjectMutation();

  const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);
  const [isCreating, setIsCreating] = useState(false);

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.name}" and all of its tasks?`)) return;
    await deleteProject.mutateAsync(project.id);
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Projects</h1>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          New project
        </button>
      </div>

      {isLoading && <p className="text-sm text-slate-500">Loading projects…</p>}

      {isError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {getErrorMessage(error)}
        </p>
      )}

      {projects && projects.length === 0 && (
        <p className="text-sm text-slate-500">
          You don&apos;t have any projects yet. Create one to start tracking tasks.
        </p>
      )}

      {projects && projects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={() => setEditingProject(project)}
              onDelete={() => handleDelete(project)}
            />
          ))}
        </div>
      )}

      {isCreating && (
        <ProjectFormModal
          onClose={() => setIsCreating(false)}
          onSubmit={async (values) => {
            await createProject.mutateAsync(values);
          }}
        />
      )}

      {editingProject && (
        <ProjectFormModal
          project={editingProject}
          onClose={() => setEditingProject(undefined)}
          onSubmit={async (values) => {
            await updateProject.mutateAsync({ id: editingProject.id, payload: values });
          }}
        />
      )}
    </div>
  );
}
