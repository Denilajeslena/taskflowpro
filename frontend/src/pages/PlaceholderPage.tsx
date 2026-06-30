import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useWorkspaces, useCreateWorkspace } from '../lib/hooks/useWorkspaces';
import toast from 'react-hot-toast';

interface PlaceholderProps {
  title: string;
}

const PlaceholderPage: React.FC<PlaceholderProps> = ({ title }) => {
  const isWorkspaces = title === 'Workspaces';
  const { data: workspaces, isLoading } = useWorkspaces();
  const { mutate: createWorkspace } = useCreateWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createWorkspace(
      { name, description },
      {
        onSuccess: () => {
          toast.success('Workspace created successfully!');
          setName('');
          setDescription('');
          setIsOpen(false);
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to create workspace');
        }
      }
    );
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl md:text-7xl font-display uppercase tracking-tighter leading-none mb-2">{title}</h1>
          <p className="text-muted-foreground uppercase tracking-widest font-semibold text-sm">TaskFlow Pro Foundation Module</p>
        </div>
        {isWorkspaces ? (
          <Button size="lg" className="shrink-0" onClick={() => setIsOpen(true)}>Create New</Button>
        ) : (
          <Button size="lg" className="shrink-0" onClick={() => toast.success(`Simulating action for ${title}`)}>Create New</Button>
        )}
      </div>
      
      {isWorkspaces && isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="bg-card border-2 border-border shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] w-full max-w-md p-6">
            <h2 className="text-2xl font-display uppercase tracking-wider mb-4">Create Workspace</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Workspace Name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Acme HQ" required autoFocus />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 uppercase tracking-wider">Description</label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Workspace details..." />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t-2 border-border/50">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit">Create</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        <Card>
          <CardHeader>
            <CardTitle>{isWorkspaces ? 'All Workspaces' : 'Recent Activity'}</CardTitle>
            <CardDescription>{isWorkspaces ? 'Manage your spaces.' : 'Track the latest updates.'}</CardDescription>
          </CardHeader>
          <CardContent>
            {isWorkspaces ? (
              isLoading ? (
                <p>Loading workspaces...</p>
              ) : workspaces && workspaces.length > 0 ? (
                <div className="space-y-3">
                  {workspaces.map((ws: any) => (
                    <div key={ws._id} className="p-3 border-2 border-border bg-background">
                      <h4 className="font-bold text-sm uppercase tracking-wider">{ws.name}</h4>
                      <p className="text-xs text-muted-foreground">{ws.description || 'No description'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-32 bg-muted/50 border-2 border-border border-dashed flex items-center justify-center">
                  <span className="font-display text-muted-foreground uppercase tracking-widest">No Workspaces</span>
                </div>
              )
            ) : (
              <div className="h-32 bg-muted/50 border-2 border-border border-dashed flex items-center justify-center">
                <span className="font-display text-muted-foreground uppercase tracking-widest">No Data</span>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
            <CardDescription>Comprehensive module breakdown.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted/50 border-2 border-border border-dashed flex items-center justify-center">
              <span className="font-display text-muted-foreground uppercase tracking-widest">Chart Area</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PlaceholderPage;
