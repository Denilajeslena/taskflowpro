import { useQuery } from '@tanstack/react-query';
import api from '../api';

// --- Workspace (Global) Analytics ---

export const useWorkspaceSummary = (workspaceId: string | null) => {
  return useQuery({
    queryKey: ['analytics', 'workspace', 'summary', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return null;
      const { data } = await api.get(`/analytics/workspace/${workspaceId}/summary`);
      return data;
    },
    enabled: !!workspaceId,
  });
};

export const useWorkspaceAnalytics = (workspaceId: string | null, filters: any = {}) => {
  return useQuery({
    queryKey: ['analytics', 'workspace', 'charts', workspaceId, filters],
    queryFn: async () => {
      if (!workspaceId) return null;
      const { data } = await api.get(`/analytics/workspace/${workspaceId}/analytics`, { params: filters });
      return data;
    },
    enabled: !!workspaceId,
  });
};

export const useWorkspaceTeamAnalytics = (workspaceId: string | null) => {
  return useQuery({
    queryKey: ['analytics', 'workspace', 'team', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return null;
      const { data } = await api.get(`/analytics/workspace/${workspaceId}/team`);
      return data;
    },
    enabled: !!workspaceId,
  });
};

// --- Project Analytics ---

export const useAnalyticsSummary = (projectId: string | null) => {
  return useQuery({
    queryKey: ['analytics', 'summary', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const { data } = await api.get(`/analytics/${projectId}/summary`);
      return data;
    },
    enabled: !!projectId,
  });
};

export const useAnalyticsProductivity = (projectId: string | null) => {
  return useQuery({
    queryKey: ['analytics', 'productivity', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const { data } = await api.get(`/analytics/${projectId}/productivity`);
      return data;
    },
    enabled: !!projectId,
  });
};

export const useAnalyticsTeam = (projectId: string | null) => {
  return useQuery({
    queryKey: ['analytics', 'team', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const { data } = await api.get(`/analytics/${projectId}/team`);
      return data;
    },
    enabled: !!projectId,
  });
};

export const useAnalyticsBurndown = (projectId: string | null) => {
  return useQuery({
    queryKey: ['analytics', 'burndown', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const { data } = await api.get(`/analytics/${projectId}/burndown`);
      return data;
    },
    enabled: !!projectId,
  });
};
