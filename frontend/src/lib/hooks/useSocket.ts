import { useEffect } from 'react';
import { socketService } from '../socket';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export const useSocket = (projectId?: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    socketService.connect();

    if (projectId) {
      socketService.joinProject(projectId);
    }

    const handleTaskChanged = () => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ['tasks', 'project', projectId] });
        queryClient.invalidateQueries({ queryKey: ['analytics'] });
      }
    };

    const handleActivityChanged = () => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ['activities', projectId] });
      }
    };

    const handleNotification = (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast(data.message || 'New notification received', {
        icon: '🔔',
      });
    };

    const handleUserStatus = (data: any) => {
      queryClient.setQueryData(['user_status', data.userId], data.status);
    };

    const handleMemberJoined = () => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      }
    };

    const handleInvitationAccepted = () => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ['project_invitations', projectId] });
      }
    };

    socketService.on('task_changed', handleTaskChanged);
    socketService.on('activity_changed', handleActivityChanged);
    socketService.on('notification_created', handleNotification);
    socketService.on('user_status', handleUserStatus);
    socketService.on('member_joined', handleMemberJoined);
    socketService.on('invitation_accepted', handleInvitationAccepted);

    return () => {
      if (projectId) {
        socketService.leaveProject(projectId);
      }
      socketService.off('task_changed', handleTaskChanged);
      socketService.off('activity_changed', handleActivityChanged);
      socketService.off('notification_created', handleNotification);
      socketService.off('user_status', handleUserStatus);
      socketService.off('member_joined', handleMemberJoined);
      socketService.off('invitation_accepted', handleInvitationAccepted);
    };
  }, [projectId, queryClient]);
};
