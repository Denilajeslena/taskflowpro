import api from '../lib/api';

export interface Invitation {
  _id: string;
  email: string;
  workspace: { _id: string; name: string; avatar?: string };
  project: { _id: string; name: string };
  invitedBy: { _id: string; name: string; avatar?: string };
  role: string;
  invitationToken: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export const inviteMember = async (data: { email: string; workspaceId: string; projectId: string; role: string }) => {
  const response = await api.post('/invitations', data);
  return response.data;
};

export const getInvitation = async (token: string): Promise<Invitation> => {
  const response = await api.get(`/invitations/${token}`);
  return response.data;
};

export const acceptInvitation = async (token: string) => {
  const response = await api.post(`/invitations/${token}/accept`);
  return response.data;
};

export const getProjectInvitations = async (projectId: string): Promise<Invitation[]> => {
  const response = await api.get(`/invitations/project/${projectId}`);
  return response.data;
};

export const resendInvitation = async (invitationId: string) => {
  const response = await api.post(`/invitations/${invitationId}/resend`);
  return response.data;
};

export const cancelInvitation = async (invitationId: string) => {
  const response = await api.post(`/invitations/${invitationId}/cancel`);
  return response.data;
};
