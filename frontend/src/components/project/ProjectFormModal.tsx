import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useCreateProject, useUpdateProject, useDeleteProject } from '../../lib/hooks/useProjects';
import { useWorkspaces } from '../../lib/hooks/useWorkspaces';
import { useAuthStore } from '../../store/useAuthStore';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const ProjectFormModal = ({ project, onClose }: { project?: any; onClose: () => void }) => {
  const isEdit = !!project;
  const navigate = useNavigate();
  const [name, setName] = useState(project?.name || '');
  const [description, setDescription] = useState(project?.description || '');
  const [workspaceId, setWorkspaceId] = useState(project?.workspace?._id || project?.workspace || '');
  const [priority, setPriority] = useState(project?.priority || 'Medium');
  const [status, setStatus] = useState(project?.status || 'Active');
  
  // New Fields: Dates & Git repository details
  const [startDate, setStartDate] = useState(project?.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '');
  const [endDate, setEndDate] = useState(project?.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '');
  const [gitUrl, setGitUrl] = useState(project?.gitRepository?.url || '');
  const [gitName, setGitName] = useState(project?.gitRepository?.name || '');
  const [gitBranch, setGitBranch] = useState(project?.gitRepository?.defaultBranch || 'main');

  const { data: workspaces, isLoading: workspacesLoading } = useWorkspaces();
  const user = useAuthStore((state) => state.user);
  
  const { mutate: createProject, isPending: createPending } = useCreateProject();
  const { mutate: updateProject, isPending: updatePending } = useUpdateProject();
  const { mutate: deleteProject, isPending: deletePending } = useDeleteProject();

  const isPending = createPending || updatePending || deletePending;

  useEffect(() => {
    if (workspaces && workspaces.length > 0 && !workspaceId) {
      setWorkspaceId(workspaces[0]._id);
    }
  }, [workspaces, workspaceId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (!workspaceId) {
      toast.error('A workspace is required');
      return;
    }
    if (!user) {
      toast.error('You must be logged in');
      return;
    }

    const projectData = {
      name,
      description,
      workspace: workspaceId,
      owner: project?.owner?._id || user._id,
      priority,
      status,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      gitRepository: {
        url: gitUrl,
        name: gitName,
        defaultBranch: gitBranch
      }
    };

    if (isEdit) {
      updateProject(
        { id: project._id, data: projectData },
        {
          onSuccess: () => {
            toast.success('Project updated successfully!');
            onClose();
          },
          onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to update project');
          }
        }
      );
    } else {
      createProject(
        projectData,
        {
          onSuccess: () => {
            toast.success('Project created successfully!');
            onClose();
          },
          onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to create project');
          }
        }
      );
    }
  };

  const handleDelete = () => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    deleteProject(project._id, {
      onSuccess: () => {
        toast.success('Project deleted successfully!');
        onClose();
        navigate('/projects');
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || 'Failed to delete project');
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card border-2 border-border shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-display uppercase tracking-wider">{isEdit ? 'Edit Project' : 'Add New Project'}</h2>
          {isEdit && (
            <Button type="button" variant="outline" className="text-red-500 border-red-500 hover:bg-red-500 hover:text-white h-8 text-xs px-2 py-0" onClick={handleDelete} disabled={isPending}>
              Delete
            </Button>
          )}
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1 uppercase tracking-wider">Project Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mobile App Redesign"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 uppercase tracking-wider">Description</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Project details..."
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider">Start Date</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider">Due Date</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider">Workspace</label>
              {workspacesLoading ? (
                <p className="text-xs text-muted-foreground">Loading workspaces...</p>
              ) : (
                <select
                  value={workspaceId}
                  onChange={(e) => setWorkspaceId(e.target.value)}
                  className="w-full bg-background border-2 border-border p-3 text-sm font-semibold focus:outline-none focus:border-primary text-foreground"
                  required
                >
                  <option value="" disabled>Select Workspace</option>
                  {workspaces && workspaces.length > 0 ? (
                    workspaces.map((ws: any) => (
                      <option key={ws._id} value={ws._id}>
                        {ws.name}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>No workspaces found. Create one first!</option>
                  )}
                </select>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full bg-background border-2 border-border p-3 text-sm font-semibold focus:outline-none focus:border-primary text-foreground"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          {isEdit && (
            <div>
              <label className="block text-xs font-bold mb-1 uppercase tracking-wider">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-background border-2 border-border p-3 text-sm font-semibold focus:outline-none focus:border-primary text-foreground"
              >
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          )}

          <div className="border-t-2 border-border/50 pt-4">
            <h4 className="text-sm font-bold uppercase tracking-wider mb-2 text-primary">Git Repository Details (Optional)</h4>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold mb-1 uppercase tracking-wider">Repository URL</label>
                <Input
                  value={gitUrl}
                  onChange={(e) => setGitUrl(e.target.value)}
                  placeholder="e.g. https://github.com/username/repo"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold mb-1 uppercase tracking-wider">Repository Name</label>
                  <Input
                    value={gitName}
                    onChange={(e) => setGitName(e.target.value)}
                    placeholder="e.g. mobile-app"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold mb-1 uppercase tracking-wider">Default Branch</label>
                  <Input
                    value={gitBranch}
                    onChange={(e) => setGitBranch(e.target.value)}
                    placeholder="e.g. main"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t-2 border-border/50">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !name.trim()}>
              {isPending ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create Project')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectFormModal;
