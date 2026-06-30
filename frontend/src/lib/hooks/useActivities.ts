import { useQuery } from '@tanstack/react-query';
import api from '../api';

export const useActivitiesByProject = (projectId: string) => {
  return useQuery({
    queryKey: ['activities', 'project', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/activities/project/${projectId}`);
      return data;
    },
    enabled: !!projectId,
  });
};

export const useActivitiesByTask = (taskId: string) => {
  return useQuery({
    queryKey: ['activities', 'task', taskId],
    queryFn: async () => {
      const { data } = await api.get(`/activities/task/${taskId}`);
      return data;
    },
    enabled: !!taskId,
  });
};
