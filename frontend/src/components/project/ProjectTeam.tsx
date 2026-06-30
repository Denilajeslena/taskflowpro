import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { MoreHorizontal, Mail, X, RefreshCw } from 'lucide-react';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { InviteMemberModal } from './InviteMemberModal';
import { getProjectInvitations, resendInvitation, cancelInvitation } from '../../services/invitationApi';
import type { Invitation } from '../../services/invitationApi';
import toast from 'react-hot-toast';

const ProjectTeam = ({ members, owner, projectId, workspaceId }: { members: any[], owner: any, projectId: string, workspaceId: string }) => {
  const queryClient = useQueryClient();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const { data: pendingInvitations = [], refetch } = useQuery<Invitation[]>({
    queryKey: ['project_invitations', projectId],
    queryFn: () => getProjectInvitations(projectId),
    enabled: !!projectId
  });

  const handleResend = async (id: string) => {
    try {
      await resendInvitation(id);
      toast.success('Invitation resent');
      refetch();
    } catch (error) {
      toast.error('Failed to resend invitation');
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelInvitation(id);
      toast.success('Invitation cancelled');
      refetch();
    } catch (error) {
      toast.error('Failed to cancel invitation');
    }
  };

  return (
    <>
      <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-xl">Team Members</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setIsInviteModalOpen(true)}>
            Invite Member
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {members && members.map((member) => {
              const liveStatus = queryClient.getQueryData(['user_status', member._id]) || member.status;
              return (
              <div key={member._id} className="flex items-center justify-between p-2 hover:bg-secondary/50 transition-colors border-2 border-transparent hover:border-border cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="border-2 border-border rounded-none">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback className="rounded-none">{member.name ? member.name.split(' ').map((n: string) => n[0]).join('') : 'U'}</AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${
                      liveStatus === 'online' ? 'bg-green-500' :
                      liveStatus === 'busy' ? 'bg-red-500' : 'bg-gray-400'
                    }`} />
                  </div>
                  <div>
                    <p className="font-bold text-sm leading-tight">{member.name} {owner === member._id ? '(Owner)' : ''}</p>
                    <p className="text-xs text-muted-foreground font-semibold">{member.role || 'Member'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={`text-xs ${
                    member.status === 'busy' ? 'text-red-500 border-red-500/50' : 'text-green-500 border-green-500/50'
                  }`}>
                    {member.status === 'busy' ? 'High' : 'Normal'}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              );
            })}
            {(!members || members.length === 0) && (
              <p className="text-sm text-muted-foreground">No members assigned.</p>
            )}
          </div>

          {pendingInvitations.length > 0 && (
            <div className="pt-4 border-t border-border">
              <h4 className="text-sm font-semibold mb-3">Pending Invitations</h4>
              <div className="space-y-3">
                {pendingInvitations.map((invitation) => (
                  <div key={invitation._id} className="flex flex-col gap-2 p-3 bg-secondary/30 rounded-md border border-border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium">{invitation.email}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] uppercase text-yellow-500 border-yellow-500/50">
                        Pending
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-muted-foreground">
                        Sent {new Date(invitation.createdAt).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="h-6 text-xs px-2" onClick={() => handleResend(invitation._id)}>
                          <RefreshCw className="w-3 h-3 mr-1" /> Resend
                        </Button>
                        <Button variant="ghost" size="sm" className="h-6 text-xs px-2 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleCancel(invitation._id)}>
                          <X className="w-3 h-3 mr-1" /> Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      <InviteMemberModal 
        isOpen={isInviteModalOpen} 
        onClose={() => {
          setIsInviteModalOpen(false);
          refetch();
        }}
        workspaceId={workspaceId}
        projectId={projectId}
      />
    </>
  );
};

export default ProjectTeam;
