import React from 'react';
import { useTasksByProject } from '../../lib/hooks/useTasks';
import { useMilestones } from '../../lib/hooks/useMilestones';
import { useSprints } from '../../lib/hooks/useSprints';
import { format } from 'date-fns';

const TimelineView = ({ projectId }: { projectId: string }) => {
  const { data: tasks, isLoading: tasksLoading } = useTasksByProject(projectId);
  const { data: milestones, isLoading: milestonesLoading } = useMilestones(projectId);
  const { data: sprints, isLoading: sprintsLoading } = useSprints(projectId);

  if (tasksLoading || milestonesLoading || sprintsLoading) {
    return <div className="text-muted-foreground p-8 text-center animate-pulse">Loading Timeline...</div>;
  }

  let items: any[] = [];

  tasks?.forEach((t: any) => {
    if (t.dueDate) items.push({ date: new Date(t.dueDate), type: 'task', title: t.title, status: t.status });
  });
  milestones?.forEach((m: any) => {
    if (m.dueDate) items.push({ date: new Date(m.dueDate), type: 'milestone', title: m.title, status: m.status });
  });
  sprints?.forEach((s: any) => {
    if (s.startDate) items.push({ date: new Date(s.startDate), type: 'sprint-start', title: `${s.name} Starts` });
    if (s.endDate) items.push({ date: new Date(s.endDate), type: 'sprint-end', title: `${s.name} Ends` });
  });

  items.sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="bg-card border border-border/50 rounded-xl p-6">
      <h3 className="text-xl font-bold mb-8">Project Timeline</h3>
      <div className="relative border-l-2 border-border/50 ml-4 space-y-8 pb-4">
        {items.map((item, index) => (
          <div key={index} className="relative pl-8">
            <div className={`absolute -left-2 top-1.5 h-4 w-4 rounded-full border-2 border-background ${
              item.type === 'milestone' ? 'bg-yellow-500' :
              item.type.includes('sprint') ? 'bg-blue-500' :
              item.status === 'Done' ? 'bg-green-500' : 'bg-primary'
            }`} />
            <div className="text-sm text-muted-foreground mb-1">{format(item.date, 'MMM dd, yyyy')}</div>
            <div className="font-medium text-lg text-foreground">{item.title}</div>
            <div className="text-sm text-muted-foreground capitalize">{item.type.replace('-', ' ')}</div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="pl-8 text-muted-foreground">No timeline events scheduled.</div>
        )}
      </div>
    </div>
  );
};

export default TimelineView;
