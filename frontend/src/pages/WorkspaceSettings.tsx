import React, { useState } from 'react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

import { useProjects } from '../lib/hooks/useProjects';
import { inviteMember } from '../services/invitationApi';
import toast from 'react-hot-toast';

const WorkspaceSettings = () => {
  const [email, setEmail] = useState('');
  const [projectId, setProjectId] = useState('');
  const [role, setRole] = useState('Member');
  const [isInviting, setIsInviting] = useState(false);
  const { data: projects = [] } = useProjects();

  const handleInvite = async () => {
    if (!email) return toast.error('Please enter an email address');
    if (!projectId) return toast.error('Please select a project to invite them to');
    
    setIsInviting(true);
    try {
      // Find the workspace ID for the selected project
      const selectedProject = projects.find((p: any) => p._id === projectId);
      if (!selectedProject) throw new Error('Project not found');
      
      await inviteMember({ email, workspaceId: selectedProject.workspace, projectId, role });
      toast.success(`Invitation sent to ${email}`);
      setEmail('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send invitation');
    } finally {
      setIsInviting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-4xl font-display uppercase tracking-wider mb-8">Workspace Settings</h1>

      <div className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
        <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Workspace Details</h3>
        <form className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">Workspace Name</label>
            <Input defaultValue="Main Workspace" />
          </div>
          <Button type="button">Save Details</Button>
        </form>
      </div>

      <div className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
        <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Invite Members to Project</h3>
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <Input 
            placeholder="Email address..." 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1" 
          />
          <div className="w-full md:w-64">
            <select 
              value={projectId} 
              onChange={(e) => setProjectId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="" disabled>Select a project</option>
              {projects.map((p: any) => (
                <option key={p._id} value={p._id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="w-full md:w-40">
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="Admin">Admin</option>
              <option value="Project Manager">Project Manager</option>
              <option value="Member">Member</option>
              <option value="Viewer">Viewer</option>
            </select>
          </div>
        </div>
        <Button onClick={handleInvite} disabled={isInviting}>
          {isInviting ? 'Sending...' : 'Send Invite'}
        </Button>
      </div>
    </div>
  );
};

export default WorkspaceSettings;
