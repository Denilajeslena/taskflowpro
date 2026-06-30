import { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useCreateTask } from '../../lib/hooks/useTasks';
import { useProjects } from '../../lib/hooks/useProjects';
import toast from 'react-hot-toast';

const TaskFormModal = ({ projectId, onClose }: { projectId?: string; onClose: () => void }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(projectId || '');
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const { mutate: createTask, isPending } = useCreateTask();

  useEffect(() => {
    if (projectId) {
      setSelectedProjectId(projectId);
    } else if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0]._id);
    }
  }, [projectId, projects, selectedProjectId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!selectedProjectId) {
      toast.error('A project is required to create a task');
      return;
    }

    createTask(
      { title, description, project: selectedProjectId, status: 'Todo', priority: 'Medium' },
      {
        onSuccess: () => {
          toast.success('Task created successfully!');
          onClose();
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to create task');
        }
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card border-2 border-border shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] w-full max-w-md p-6">
        <h2 className="text-2xl font-display uppercase tracking-wider mb-4">Add New Task</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Task Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Design Login Screen"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Description</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Task details..."
            />
          </div>
          {!projectId && (
            <div>
              <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Project</label>
              {projectsLoading ? (
                <p className="text-sm text-muted-foreground">Loading projects...</p>
              ) : (
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full bg-background border-2 border-border p-3 font-semibold focus:outline-none focus:border-primary text-foreground"
                  required
                >
                  <option value="" disabled>Select Project</option>
                  {projects && projects.length > 0 ? (
                    projects.map((proj: any) => (
                      <option key={proj._id} value={proj._id}>
                        {proj.name}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>No projects found. Create one first!</option>
                  )}
                </select>
              )}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-4 border-t-2 border-border/50">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !title.trim()}>
              {isPending ? 'Saving...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormModal;
