import { useState } from 'react';
import { Gantt, ViewMode } from 'gantt-task-react';
import type { Task as GanttTask } from 'gantt-task-react';
import 'gantt-task-react/dist/index.css';
import { useTasksByProject, useUpdateTask } from '../../lib/hooks/useTasks';
import TaskDrawer from '../kanban/TaskDrawer';

interface GanttViewProps {
  projectId: string;
}

const GanttView = ({ projectId }: GanttViewProps) => {
  const { data: rawTasks = [], isLoading } = useTasksByProject(projectId);
  const { mutate: updateTask } = useUpdateTask();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Week);

  const tasks: GanttTask[] = rawTasks.length > 0 ? rawTasks.map((task: any) => ({
    start: task.startDate ? new Date(task.startDate) : new Date(task.createdAt),
    end: task.dueDate ? new Date(task.dueDate) : task.endDate ? new Date(task.endDate) : new Date(new Date(task.createdAt).getTime() + 86400000),
    name: task.title,
    id: task._id,
    type: task.isMilestone ? 'milestone' : 'task',
    progress: task.progress || 0,
    isDisabled: false,
    dependencies: task.dependencies || [],
    styles: {
      backgroundColor: task.isMilestone ? '#ef4444' : '#1e293b',
      backgroundSelectedColor: '#334155',
      progressColor: '#ef4444',
      progressSelectedColor: '#dc2626'
    }
  })) : [
    // Provide a dummy task if empty, else library might crash
    {
      start: new Date(),
      end: new Date(new Date().getTime() + 86400000),
      name: 'No Tasks',
      id: 'dummy',
      type: 'task',
      progress: 0,
      isDisabled: true
    }
  ];

  const handleTaskChange = (task: GanttTask) => {
    if (task.id === 'dummy') return;
    updateTask({
      id: task.id,
      data: { startDate: task.start, dueDate: task.end, endDate: task.end, progress: task.progress }
    });
  };

  const handleTaskDelete = () => {
    // Optional: implement delete from Gantt
  };

  const handleProgressChange = async (task: GanttTask) => {
    if (task.id === 'dummy') return;
    updateTask({
      id: task.id,
      data: { progress: task.progress }
    });
  };

  const handleSelect = (task: GanttTask, isSelected: boolean) => {
    if (isSelected && task.id !== 'dummy') {
      setSelectedTaskId(task.id);
    }
  };

  if (isLoading) return <div className="p-10 text-center font-bold">Loading Gantt Chart...</div>;

  return (
    <div className="bg-card border-2 border-border p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] overflow-hidden">
      <div className="flex justify-end gap-2 mb-4">
        <button onClick={() => setViewMode(ViewMode.Day)} className={`px-3 py-1 border-2 border-border text-xs font-bold uppercase ${viewMode === ViewMode.Day ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>Day</button>
        <button onClick={() => setViewMode(ViewMode.Week)} className={`px-3 py-1 border-2 border-border text-xs font-bold uppercase ${viewMode === ViewMode.Week ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>Week</button>
        <button onClick={() => setViewMode(ViewMode.Month)} className={`px-3 py-1 border-2 border-border text-xs font-bold uppercase ${viewMode === ViewMode.Month ? 'bg-primary text-primary-foreground' : 'bg-background'}`}>Month</button>
      </div>
      
      <div className="gantt-container" style={{ WebkitFontSmoothing: 'antialiased' }}>
        <Gantt
          tasks={tasks}
          viewMode={viewMode}
          onDateChange={handleTaskChange}
          onDelete={handleTaskDelete}
          onProgressChange={handleProgressChange}
          onSelect={handleSelect}
          listCellWidth={"155px"}
          columnWidth={65}
          fontFamily="'Inter', sans-serif"
          fontSize="12"
          barCornerRadius={0}
        />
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

export default GanttView;
