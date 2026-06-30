import React, { useState } from 'react';
import { useMilestones, useCreateMilestone, useDeleteMilestone } from '../../lib/hooks/useMilestones';
import { format } from 'date-fns';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const MilestoneDashboard = ({ projectId }: { projectId: string }) => {
  const { data: milestones, isLoading } = useMilestones(projectId);
  const createMilestone = useCreateMilestone(projectId);
  const deleteMilestone = useDeleteMilestone(projectId);

  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading Milestones...</div>;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !dueDate) return toast.error('Title and due date are required');
    try {
      await createMilestone.mutateAsync({ title, dueDate: new Date(dueDate).toISOString() });
      setTitle(''); setDueDate('');
      toast.success('Milestone created');
    } catch (error) {
      toast.error('Failed to create milestone');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border/50 rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4">Create Milestone</h3>
        <form onSubmit={handleCreate} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-muted-foreground mb-1">Title</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary transition-colors" placeholder="e.g. Beta Release" />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Due Date</label>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="w-full bg-background border border-border/50 rounded-lg px-4 py-2 text-foreground focus:outline-none focus:border-primary transition-colors" />
          </div>
          <button type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 h-[42px]">
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {milestones?.map((milestone: any) => (
          <div key={milestone._id} className="bg-card border border-border/50 rounded-xl p-6 relative group">
            <button onClick={() => deleteMilestone.mutate(milestone._id)} className="absolute top-4 right-4 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
              <Trash2 size={18} />
            </button>
            <div className="flex items-start justify-between mb-4">
              <h4 className="font-semibold text-lg">{milestone.title}</h4>
            </div>
            <div className="text-sm text-muted-foreground mb-4">
              Due: {milestone.dueDate ? format(new Date(milestone.dueDate), 'MMM dd, yyyy') : 'No Date'}
            </div>
            
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium text-primary">{milestone.progress || 0}%</span>
              </div>
              <div className="h-2 bg-background rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all duration-500" style={{ width: `${milestone.progress || 0}%` }} />
              </div>
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
               <div className="flex items-center gap-1">
                 <CheckCircle2 size={16} className="text-green-500" />
                 <span>{milestone.completedTasks || 0}</span>
               </div>
               <div>{milestone.totalTasks || 0} Total Tasks</div>
            </div>
          </div>
        ))}
        {milestones?.length === 0 && (
          <div className="col-span-full p-12 text-center text-muted-foreground bg-card border border-border/50 rounded-xl">
            No milestones created yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default MilestoneDashboard;
