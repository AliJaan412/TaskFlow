import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as tasksApi from '../api/tasks';
import type { CreateTaskItemRequest, UpdateTaskItemRequest } from '../types';

const tasksKey = (projectId: number) => ['tasks', projectId] as const;

export function useTasksQuery(projectId: number) {
  return useQuery({
    queryKey: tasksKey(projectId),
    queryFn: () => tasksApi.fetchTasksForProject(projectId),
    enabled: Number.isFinite(projectId),
  });
}

export function useCreateTaskMutation(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskItemRequest) => tasksApi.createTask(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksKey(projectId) }),
  });
}

export function useUpdateTaskMutation(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateTaskItemRequest }) =>
      tasksApi.updateTask(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksKey(projectId) }),
  });
}

export function useDeleteTaskMutation(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tasksApi.deleteTask(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tasksKey(projectId) }),
  });
}
