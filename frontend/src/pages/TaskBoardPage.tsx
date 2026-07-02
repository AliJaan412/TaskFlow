import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { TaskColumn } from '../components/tasks/TaskColumn';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import type { TaskFormValues } from '../components/tasks/TaskFormModal';
import { useProjectQuery } from '../hooks/useProjects';
import { useCreateTaskMutation, useDeleteTaskMutation, useTasksQuery, useUpdateTaskMutation } from '../hooks/useTasks';
import { getErrorMessage } from '../api/client';
import type { TaskItem, TaskStatus } from '../types';

const COLUMNS: { status: TaskStatus; title: string }[] = [
  { status: 'ToDo', title: 'To Do' },
  { status: 'InProgress', title: 'In Progress' },
  { status: 'Done', title: 'Done' },
];

export function TaskBoardPage() {
  const { projectId: projectIdParam } = useParams<{ projectId: string }>();
  const projectId = Number(projectIdParam);

  const { data: project } = useProjectQuery(projectId);
  const { data: tasks, isLoading, isError, error } = useTasksQuery(projectId);

  const createTask = useCreateTaskMutation(projectId);
  const updateTask = useUpdateTaskMutation(projectId);
  const deleteTask = useDeleteTaskMutation(projectId);

  const [editingTask, setEditingTask] = useState<TaskItem | undefined>(undefined);
  const [creatingStatus, setCreatingStatus] = useState<TaskStatus | null>(null);

  const handleDropTask = async (taskId: number, status: TaskStatus) => {
    const task = tasks?.find((t) => t.id === taskId);
    if (!task || task.status === status) return;

    await updateTask.mutateAsync({
      id: task.id,
      payload: {
        title: task.title,
        description: task.description ?? undefined,
        status,
        priority: task.priority,
        dueDate: task.dueDate,
      },
    });
  };

  const handleDeleteTask = async (task: TaskItem) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    await deleteTask.mutateAsync(task.id);
  };

  const handleCreateSubmit = async (values: TaskFormValues) => {
    await createTask.mutateAsync({
      title: values.title,
      description: values.description || undefined,
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate || null,
      projectId,
    });
  };

  const handleEditSubmit = async (values: TaskFormValues) => {
    if (!editingTask) return;
    await updateTask.mutateAsync({
      id: editingTask.id,
      payload: {
        title: values.title,
        description: values.description || undefined,
        status: values.status,
        priority: values.priority,
        dueDate: values.dueDate || null,
      },
    });
  };

  return (
    <div>
      <div className="mb-6">
        <Link to="/projects" className="text-sm text-indigo-600 hover:text-indigo-500">
          ← All projects
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-900">{project?.name ?? 'Task board'}</h1>
        {project?.description && <p className="text-sm text-slate-500">{project.description}</p>}
      </div>

      {isLoading && <p className="text-sm text-slate-500">Loading tasks…</p>}

      {isError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {getErrorMessage(error)}
        </p>
      )}

      {tasks && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((column) => (
            <TaskColumn
              key={column.status}
              status={column.status}
              title={column.title}
              tasks={tasks.filter((task) => task.status === column.status)}
              onAddTask={() => setCreatingStatus(column.status)}
              onEditTask={setEditingTask}
              onDeleteTask={handleDeleteTask}
              onDropTask={handleDropTask}
            />
          ))}
        </div>
      )}

      {creatingStatus && (
        <TaskFormModal
          defaultStatus={creatingStatus}
          onClose={() => setCreatingStatus(null)}
          onSubmit={handleCreateSubmit}
        />
      )}

      {editingTask && (
        <TaskFormModal task={editingTask} onClose={() => setEditingTask(undefined)} onSubmit={handleEditSubmit} />
      )}
    </div>
  );
}
