import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export const useProjectFiles = (projectId: string) => {
  return useQuery({
    queryKey: ['files', projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/files`);
      return data;
    },
    enabled: !!projectId,
  });
};

export const useUploadFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, file }: { projectId: string; file: File }) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post(`/projects/${projectId}/files`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['files', variables.projectId] });
    },
  });
};

export const useDeleteFile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, fileId }: { projectId: string; fileId: string }) => {
      const response = await api.delete(`/files/${fileId}`);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['files', variables.projectId] });
    },
  });
};
