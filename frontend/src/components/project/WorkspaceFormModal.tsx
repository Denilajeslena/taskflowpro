import { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useCreateWorkspace, useUpdateWorkspace } from '../../lib/hooks/useWorkspaces';
import toast from 'react-hot-toast';

const THEME_COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Green', hex: '#22c55e' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Indigo', hex: '#6366f1' },
  { name: 'Violet', hex: '#8b5cf6' },
  { name: 'Pink', hex: '#ec4899' },
];

interface WorkspaceFormModalProps {
  workspace?: any;
  onClose: () => void;
}

const WorkspaceFormModal: React.FC<WorkspaceFormModalProps> = ({ workspace, onClose }) => {
  const isEdit = !!workspace;
  const [name, setName] = useState(workspace?.name || '');
  const [description, setDescription] = useState(workspace?.description || '');
  const [avatar, setAvatar] = useState(workspace?.avatar || '');
  const [themeColor, setThemeColor] = useState(workspace?.themeColor || '#ef4444');

  const { mutate: createWorkspace, isPending: createPending } = useCreateWorkspace();
  const { mutate: updateWorkspace, isPending: updatePending } = useUpdateWorkspace();

  const isPending = createPending || updatePending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const data = {
      name,
      description,
      avatar,
      themeColor
    };

    if (isEdit) {
      updateWorkspace(
        { id: workspace._id, data },
        {
          onSuccess: () => {
            toast.success('Workspace updated successfully!');
            onClose();
          },
          onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to update workspace');
          }
        }
      );
    } else {
      createWorkspace(
        data,
        {
          onSuccess: () => {
            toast.success('Workspace created successfully!');
            onClose();
          },
          onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to create workspace');
          }
        }
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card border-2 border-border shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] w-full max-w-md p-6">
        <h2 className="text-2xl font-display uppercase tracking-wider mb-4">
          {isEdit ? 'Edit Workspace' : 'Create Workspace'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Workspace Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme Studio"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Description</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Workspace details..."
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Avatar Icon URL</label>
            <Input
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="e.g. https://example.com/logo.png"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Theme Color</label>
            <div className="flex flex-wrap gap-2 pt-1">
              {THEME_COLORS.map((color) => (
                <button
                  key={color.hex}
                  type="button"
                  onClick={() => setThemeColor(color.hex)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    themeColor === color.hex ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t-2 border-border/50">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !name.trim()}>
              {isPending ? 'Saving...' : (isEdit ? 'Save Changes' : 'Create')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkspaceFormModal;
