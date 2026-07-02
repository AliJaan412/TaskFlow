import { useState } from 'react';
import type { DragEvent } from 'react';
import { TaskCard } from './TaskCard';
import type { TaskItem, TaskStatus } from '../../types';

interface TaskColumnProps {
  status: TaskStatus;
  title: string;
  tasks: TaskItem[];
  onAddTask: () => void;
  onEditTask: (task: TaskItem) => void;
  onDeleteTask: (task: TaskItem) => void;
  onDropTask: (taskId: number, status: TaskStatus) => void;
}

export function TaskColumn({
  status,
  title,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onDropTask,
}: TaskColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const taskId = Number(event.dataTransfer.getData('text/plain'));
    if (Number.isFinite(taskId)) {
      onDropTask(taskId, status);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      className={`flex min-h-[300px] flex-col rounded-xl border p-3 transition ${
        isDragOver ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 bg-slate-100/60'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700">
          {title} <span className="text-slate-400">({tasks.length})</span>
        </h3>
        <button
          type="button"
          onClick={onAddTask}
          aria-label={`Add task to ${title}`}
          className="rounded-md px-2 py-0.5 text-lg leading-none text-slate-500 hover:bg-slate-200"
        >
          +
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={() => onEditTask(task)}
            onDelete={() => onDeleteTask(task)}
          />
        ))}
      </div>
    </div>
  );
}
