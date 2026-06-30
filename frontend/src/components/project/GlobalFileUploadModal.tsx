import { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import { useUploadFile } from '../../lib/hooks/useFiles';
import { useProjects } from '../../lib/hooks/useProjects';
import { UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';

const GlobalFileUploadModal = ({ onClose }: { onClose: () => void }) => {
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const { mutate: uploadFile, isPending } = useUploadFile();

  useEffect(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0]._id);
    }
  }, [projects, selectedProjectId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error('File exceeds maximum size of 50MB');
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }
    if (!selectedProjectId) {
      toast.error('A project is required to upload a file');
      return;
    }

    uploadFile(
      { projectId: selectedProjectId, file: selectedFile },
      {
        onSuccess: () => {
          toast.success('File uploaded successfully!');
          onClose();
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to upload file');
        }
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card border-2 border-border shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] w-full max-w-md p-6">
        <h2 className="text-2xl font-display uppercase tracking-wider mb-4">Upload File</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          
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

          <div>
            <label className="block text-sm font-bold mb-1 uppercase tracking-wider">File</label>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              className="hidden" 
            />
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border p-6 flex flex-col items-center justify-center text-center hover:bg-secondary/20 transition-colors cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-5 h-5" />
              </div>
              <p className="text-sm font-bold">
                {selectedFile ? selectedFile.name : 'Click to select a file'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Maximum size: 50MB</p>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t-2 border-border/50">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || !selectedFile || !selectedProjectId}>
              {isPending ? 'Uploading...' : 'Upload File'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GlobalFileUploadModal;
