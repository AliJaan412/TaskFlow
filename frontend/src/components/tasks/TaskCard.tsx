import type { DragEvent } from 'react';
import type { TaskItem, TaskPriority } from '../../types';

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  Low: 'bg-slate-100 text-slate-600',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-red-100 text-red-700',
};

function formatDueDate(dueDate: string | null): string | null {
  if (!dueDate) return null;
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }).format(
    new Date(dueDate),
  );
}

interface TaskCardProps {
  task: TaskItem;
  onEdit: () => void;
  onDelete: () => void;
}

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData('text/plain', String(task.id));
    event.dataTransfer.effectAllowed = 'move';
  };

  const dueDate = formatDueDate(task.dueDate);

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-slate-900">{task.title}</h4>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      {task.description && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{task.description}</p>}

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-slate-400">{dueDate ? `Due ${dueDate}` : ''}</span>
        <div className="flex gap-1 text-xs">
          <button type="button" onClick={onEdit} className="rounded px-1.5 py-0.5 text-slate-500 hover:bg-slate-100">
            Edit
          </button>
          <button type="button" onClick={onDelete} className="rounded px-1.5 py-0.5 text-red-500 hover:bg-red-50">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
