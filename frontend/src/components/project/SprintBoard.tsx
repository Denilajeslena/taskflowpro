import React, { useState } from 'react';
import { useSprints, useCreateSprint, useDeleteSprint } from '../../lib/hooks/useSprints';
import { format } from 'date-fns';
import { Plus, Trash2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const SprintBoard = ({ projectId }: { projectId: string }) => {
  const { data: sprints, isLoading } = useSprints(projectId);
  const createSprint = useCreateSprint(projectId);
  const deleteSprint = useDeleteSprint(projectId);

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading Sprints...</div>;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !startDate || !endDate) return toast.error('All fields are required');
    try {
      await createSprint.mutateAsync({ name, startDate: new Date(startDate).toISOString(), endDate: new Date(endDate).toISOString() });
      setName(''); setStartDate(''); setEndDate('');
      toast.success('Sprint created');
    } catch (error) {
      toast.error('Failed to create sprint');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border/50 rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4">Plan Sprint</h3>
        <form onSubmit={handleCreate} className="flex gap-4 items-end flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-muted-foreground mb-1">Sprint Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary transition-colors" placeholder="e.g. Sprint 1" />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <button type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 h-[42px]">
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {sprints?.map((sprint: any) => (
          <div key={sprint._id} className="bg-card border border-border/50 rounded-xl p-6 flex justify-between items-center group">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h4 className="font-semibold text-lg">{sprint.name}</h4>
                <span className={`px-2 py-0.5 text-xs rounded-full ${sprint.status === 'Active' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                  {sprint.status}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar size={16} />
                <span>{format(new Date(sprint.startDate), 'MMM dd')} - {format(new Date(sprint.endDate), 'MMM dd, yyyy')}</span>
              </div>
            </div>
            
            <button onClick={() => deleteSprint.mutate(sprint._id)} className="text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2">
              <Trash2 size={20} />
            </button>
          </div>
        ))}
        {sprints?.length === 0 && (
          <div className="p-12 text-center text-muted-foreground bg-card border border-border/50 rounded-xl">
            No sprints planned yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default SprintBoard;
