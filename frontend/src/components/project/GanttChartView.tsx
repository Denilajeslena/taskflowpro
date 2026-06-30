import React from 'react';
import { Gantt, type Task as GanttTask } from 'gantt-task-react';
import 'gantt-task-react/dist/index.css';
import { useTasksByProject, useUpdateTask } from '../../lib/hooks/useTasks';
import { useMilestones } from '../../lib/hooks/useMilestones';
import toast from 'react-hot-toast';

interface GanttChartViewProps {
  projectId: string;
}

const GanttChartView = ({ projectId }: GanttChartViewProps) => {
  const { data: tasks, isLoading: tasksLoading } = useTasksByProject(projectId);
  const { data: milestones, isLoading: milestonesLoading } = useMilestones(projectId);
  const updateTask = useUpdateTask();

  if (tasksLoading || milestonesLoading) {
    return <div className="text-muted-foreground p-8 text-center animate-pulse">Loading Gantt Chart...</div>;
  }

  let ganttTasks: GanttTask[] = [];

  tasks?.forEach((task: any) => {
    if (task.startDate && task.dueDate) {
      ganttTasks.push({
        start: new Date(task.startDate),
        end: new Date(task.dueDate),
        name: task.title,
        id: task._id,
        type: task.isMilestone ? 'milestone' : 'task',
        progress: task.progress || 0,
        isDisabled: false,
        styles: { progressColor: '#ef4444', progressSelectedColor: '#dc2626' },
        dependencies: task.dependencies?.map((d: any) => d.task) || []
      });
    }
  });

  milestones?.forEach((milestone: any) => {
    if (milestone.dueDate) {
      ganttTasks.push({
        start: new Date(milestone.dueDate),
        end: new Date(milestone.dueDate),
        name: `🏆 ${milestone.title}`,
        id: milestone._id,
        type: 'milestone',
        progress: milestone.progress || 0,
        isDisabled: false,
        styles: { progressColor: '#eab308', progressSelectedColor: '#ca8a04' }
      });
    }
  });

  // Ensure there's at least one task or Gantt will crash
  if (ganttTasks.length === 0) {
    ganttTasks.push({
      start: new Date(),
      end: new Date(),
      name: 'No tasks scheduled',
      id: 'dummy',
      type: 'task',
      progress: 0,
      isDisabled: true
    });
  }

  const handleTaskChange = async (task: GanttTask) => {
    if (task.id === 'dummy') return;
    try {
      await updateTask.mutateAsync({
        id: task.id,
        data: { startDate: task.start.toISOString(), dueDate: task.end.toISOString(), progress: task.progress }
      });
      toast.success('Task timeline updated');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update timeline');
    }
  };

  return (
    <div className="bg-card border border-border/50 rounded-xl p-6 overflow-x-auto">
      <h3 className="text-xl font-bold mb-6">Gantt Chart</h3>
      <div className="min-w-[800px]">
        <Gantt
          tasks={ganttTasks}
          viewMode={'Week' as any}
          onDateChange={handleTaskChange}
          onProgressChange={handleTaskChange}
          listCellWidth=""
          columnWidth={60}
          barCornerRadius={4}
          barFill={50}
          arrowColor="#6b7280"
          arrowIndent={20}
        />
      </div>
    </div>
  );
};

export default GanttChartView;
