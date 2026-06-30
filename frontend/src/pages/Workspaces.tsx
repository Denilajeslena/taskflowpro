import { useState } from 'react';
import { useWorkspaces, useInviteWorkspaceMember, useUpdateWorkspaceMemberRole, useRemoveWorkspaceMember, useDeleteWorkspace } from '../lib/hooks/useWorkspaces';
import { useProjects } from '../lib/hooks/useProjects';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/Avatar';
import WorkspaceFormModal from '../components/project/WorkspaceFormModal';
import { Plus, Settings, Users, FolderOpen, Mail, Trash2, Edit2, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

const Workspaces = () => {
  const user = useAuthStore((state) => state.user);
  const { data: workspaces, isLoading: workspacesLoading } = useWorkspaces();
  const { data: projects } = useProjects();
  
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editWorkspace, setEditWorkspace] = useState<any | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Member');

  const { mutate: inviteMember } = useInviteWorkspaceMember();
  const { mutate: updateRole } = useUpdateWorkspaceMemberRole();
  const { mutate: removeMember } = useRemoveWorkspaceMember();
  const { mutate: deleteWorkspace } = useDeleteWorkspace();

  const activeWorkspace = workspaces?.find((w: any) => w._id === (activeWorkspaceId || workspaces?.[0]?._id)) || workspaces?.[0];

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorkspace || !inviteEmail.trim()) return;

    inviteMember(
      { id: activeWorkspace._id, email: inviteEmail, role: inviteRole },
      {
        onSuccess: () => {
          toast.success(`Successfully invited ${inviteEmail}!`);
          setInviteEmail('');
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to invite member');
        }
      }
    );
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    if (!activeWorkspace) return;
    updateRole(
      { id: activeWorkspace._id, userId, role: newRole },
      {
        onSuccess: () => toast.success('Member role updated!'),
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to update role')
      }
    );
  };

  const handleRemoveMember = (userId: string) => {
    if (!activeWorkspace) return;
    if (!window.confirm('Remove this member from the workspace?')) return;
    removeMember(
      { id: activeWorkspace._id, userId },
      {
        onSuccess: () => toast.success('Member removed!'),
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to remove member')
      }
    );
  };

  const handleDeleteWorkspace = (wsId: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this workspace? All projects inside will lose their workspace reference.')) return;
    deleteWorkspace(wsId, {
      onSuccess: () => {
        toast.success('Workspace deleted successfully!');
        setActiveWorkspaceId(null);
      },
      onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete workspace')
    });
  };

  if (workspacesLoading) {
    return <div className="p-10 text-center font-bold text-xl">Loading workspaces...</div>;
  }

  const workspaceProjectsCount = (wsId: string) => {
    return projects?.filter((p: any) => (p.workspace?._id || p.workspace) === wsId).length || 0;
  };

  return (
    <div className="max-w-[1600px] mx-auto w-full pb-10 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-display uppercase tracking-widest leading-none mb-2">Workspaces</h1>
          <p className="text-muted-foreground font-semibold uppercase tracking-widest text-xs">Manage workspace settings and team roles</p>
        </div>
        <Button onClick={() => { setEditWorkspace(null); setIsFormOpen(true); }} className="gap-2">
          <Plus size={18} /> Create Workspace
        </Button>
      </div>

      {!workspaces || workspaces.length === 0 ? (
        <div className="text-center py-20 bg-card border-2 border-border border-dashed shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <ShieldAlert size={48} className="mx-auto text-primary mb-4 animate-bounce" />
          <h3 className="text-2xl font-bold uppercase tracking-wider mb-2">No Workspaces Found</h3>
          <p className="text-muted-foreground mb-6">Create a workspace to start organizing your projects and team members.</p>
          <Button onClick={() => setIsFormOpen(true)}>Create Workspace</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Workspaces Sidebar List */}
          <div className="space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Your Workspaces</h3>
            {workspaces.map((ws: any) => {
              const isActive = activeWorkspace?._id === ws._id;
              const isOwner = ws.owner?._id === user?._id;
              return (
                <div
                  key={ws._id}
                  onClick={() => setActiveWorkspaceId(ws._id)}
                  className={`p-4 border-2 transition-all cursor-pointer flex justify-between items-center ${
                    isActive 
                      ? 'bg-primary text-primary-foreground border-border shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]'
                      : 'bg-card border-border hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 flex items-center justify-center font-bold text-xs border"
                      style={{ borderColor: isActive ? '#fff' : ws.themeColor || '#ef4444', backgroundColor: (ws.themeColor || '#ef4444') + '20' }}
                    >
                      {ws.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm uppercase tracking-wider">{ws.name}</h4>
                      <p className={`text-xs ${isActive ? 'text-primary-foreground/75' : 'text-muted-foreground'}`}>
                        {ws.members?.length || 0} members
                      </p>
                    </div>
                  </div>
                  {isOwner && (
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditWorkspace(ws);
                          setIsFormOpen(true);
                        }}
                        className={`p-1 rounded transition-colors ${isActive ? 'hover:bg-primary-foreground/10 text-primary-foreground' : 'hover:bg-secondary text-muted-foreground'}`}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteWorkspace(ws._id);
                        }}
                        className={`p-1 rounded transition-colors ${isActive ? 'hover:bg-primary-foreground/10 text-primary-foreground' : 'hover:bg-secondary text-red-500'}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Workspace Settings Dashboard */}
          {activeWorkspace && (
            <div className="lg:col-span-3 space-y-6">
              {/* Workspace Header Details */}
              <div className="bg-card border-2 border-border p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex justify-between items-start flex-wrap gap-4">
                  <div className="flex gap-4 items-center">
                    {activeWorkspace.avatar ? (
                      <Avatar className="w-16 h-16 border-2 border-border">
                        <AvatarImage src={activeWorkspace.avatar} />
                        <AvatarFallback>{activeWorkspace.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    ) : (
                      <div 
                        className="w-16 h-16 border-4 flex items-center justify-center font-black text-2xl"
                        style={{ borderColor: activeWorkspace.themeColor || '#ef4444', backgroundColor: (activeWorkspace.themeColor || '#ef4444') + '10' }}
                      >
                        {activeWorkspace.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h2 className="text-3xl font-display uppercase tracking-wider">{activeWorkspace.name}</h2>
                      <p className="text-muted-foreground text-sm">{activeWorkspace.description || 'No description provided.'}</p>
                    </div>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      <div>
                        <div className="font-bold">{activeWorkspace.members?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Team Members</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <FolderOpen className="w-4 h-4 text-primary" />
                      <div>
                        <div className="font-bold">{workspaceProjectsCount(activeWorkspace._id)}</div>
                        <div className="text-xs text-muted-foreground">Active Projects</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Members Management & Invite Layout */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Team Members List */}
                <div className="md:col-span-2 bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-4">
                  <h3 className="font-bold text-sm uppercase tracking-wider border-b-2 border-border pb-2">Workspace Team</h3>
                  <div className="divide-y divide-border/50 max-h-[400px] overflow-y-auto">
                    {activeWorkspace.members?.map((memberObj: any) => {
                      const m = memberObj.user;
                      if (!m) return null;
                      const isSelf = m._id === user?._id;
                      const isWorkspaceOwner = activeWorkspace.owner?._id === m._id;
                      return (
                        <div key={m._id} className="flex justify-between items-center py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-8 h-8 border">
                              <AvatarImage src={m.avatar} />
                              <AvatarFallback>{m.name ? m.name.charAt(0) : 'U'}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="font-bold text-sm flex items-center gap-1.5">
                                {m.name} {isSelf && <span className="text-[10px] bg-secondary text-muted-foreground px-1 py-0">You</span>}
                              </h4>
                              <p className="text-xs text-muted-foreground">{m.email}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            {isWorkspaceOwner ? (
                              <span className="text-xs font-bold text-primary uppercase tracking-widest">Owner</span>
                            ) : (
                              <select
                                value={memberObj.role}
                                onChange={(e) => handleRoleChange(m._id, e.target.value)}
                                className="bg-background border border-border text-xs font-semibold p-1 focus:outline-none"
                              >
                                <option value="Admin">Admin</option>
                                <option value="Project Manager">PM</option>
                                <option value="Member">Member</option>
                                <option value="Viewer">Viewer</option>
                              </select>
                            )}
                            {!isWorkspaceOwner && !isSelf && (
                              <button
                                onClick={() => handleRemoveMember(m._id)}
                                className="text-red-500 hover:text-red-700 p-1 transition-colors"
                                title="Remove member"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Invite Form */}
                <div className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] space-y-4">
                  <h3 className="font-bold text-sm uppercase tracking-wider border-b-2 border-border pb-2">Invite Members</h3>
                  <form onSubmit={handleInvite} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">Email Address</label>
                      <Input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="collaborator@example.com"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider mb-1">Assigned Role</label>
                      <select
                        value={inviteRole}
                        onChange={(e) => setInviteRole(e.target.value)}
                        className="w-full bg-background border-2 border-border p-2.5 text-xs font-bold uppercase tracking-wider focus:outline-none text-foreground"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Project Manager">Project Manager</option>
                        <option value="Member">Member</option>
                        <option value="Viewer">Viewer</option>
                      </select>
                    </div>
                    <Button type="submit" className="w-full gap-2">
                      <Mail size={16} /> Send Invitation
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {isFormOpen && (
        <WorkspaceFormModal workspace={editWorkspace} onClose={() => setIsFormOpen(false)} />
      )}
    </div>
  );
};

export default Workspaces;
