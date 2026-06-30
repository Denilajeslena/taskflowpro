import React from 'react';
import { useTasksByProject } from '../../lib/hooks/useTasks';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Flag } from 'lucide-react';
import TaskDrawer from '../kanban/TaskDrawer';

interface TimelineViewProps {
  projectId: string;
}

const TimelineView = ({ projectId }: TimelineViewProps) => {
  const { data: tasks = [], isLoading } = useTasksByProject(projectId);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(null);

  if (isLoading) return <div className="p-10 text-center font-bold">Loading Timeline...</div>;

  // Only show milestones or high priority tasks on the simplified timeline
  const timelineEvents = tasks
    .filter((t: any) => t.isMilestone || t.priority === 'Critical')
    .sort((a: any, b: any) => new Date(a.dueDate || a.createdAt).getTime() - new Date(b.dueDate || b.createdAt).getTime());

  return (
    <div className="bg-card border-2 border-border p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)]">
      <h3 className="text-xl font-display uppercase tracking-wider mb-8 flex items-center gap-2">
        <Flag className="w-6 h-6 text-primary" /> Key Project Milestones
      </h3>
      
      <div className="relative border-l-2 border-border ml-4 space-y-12 pb-8">
        {timelineEvents.map((event: any, index: number) => (
          <motion.div 
            key={event._id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative pl-8 group cursor-pointer"
            onClick={() => setSelectedTaskId(event._id)}
          >
            <div className={`absolute -left-[11px] top-1 w-5 h-5 border-2 border-background shadow-[0_0_0_2px_currentColor] ${event.isMilestone ? 'bg-primary text-primary' : 'bg-orange-500 text-orange-500'} group-hover:scale-125 transition-transform`} />
            
            <div className="bg-background border-2 border-border p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] group-hover:-translate-y-1 transition-transform">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-lg leading-tight">{event.title}</h4>
                <div className="flex items-center gap-1 text-xs font-bold text-muted-foreground bg-secondary/50 px-2 py-1 border border-border">
                  <CalendarIcon className="w-3 h-3" />
                  {event.dueDate ? new Date(event.dueDate).toLocaleDateString() : 'TBD'}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{event.description || 'No description provided.'}</p>
            </div>
          </motion.div>
        ))}
        {timelineEvents.length === 0 && (
          <p className="pl-8 text-sm text-muted-foreground italic">No milestones or critical tasks established yet.</p>
        )}
      </div>

      {selectedTaskId && (
        <TaskDrawer 
          taskId={selectedTaskId} 
          projectId={projectId}
          onClose={() => setSelectedTaskId(null)} 
        />
      )}
    </div>
  );
};

export default TimelineView;
