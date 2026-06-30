import { useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import type { Event } from 'react-big-calendar';
import withDragAndDropModule from 'react-big-calendar/lib/addons/dragAndDrop';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'react-big-calendar/lib/addons/dragAndDrop/styles.css';
import { useTasksByProject, useUpdateTask } from '../../lib/hooks/useTasks';
import TaskDrawer from '../kanban/TaskDrawer';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const withDragAndDrop = (withDragAndDropModule as any).default || withDragAndDropModule;
const DnDCalendar = withDragAndDrop(Calendar);

interface CalendarViewProps {
  projectId: string;
}

const CalendarView = ({ projectId }: CalendarViewProps) => {
  const { data: tasks = [], isLoading } = useTasksByProject(projectId);
  const { mutate: updateTask } = useUpdateTask();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const events = tasks.map((task: any) => ({
    id: task._id,
    title: task.title,
    start: task.startDate ? new Date(task.startDate) : new Date(task.createdAt),
    end: task.dueDate ? new Date(task.dueDate) : task.endDate ? new Date(task.endDate) : new Date(task.createdAt),
    resource: task,
    isMilestone: task.isMilestone,
  }));

  const onEventDrop = ({ event, start, end }: any) => {
    updateTask({
      id: event.id,
      data: { startDate: start, dueDate: end, endDate: end }
    });
  };

  const onEventResize = ({ event, start, end }: any) => {
    updateTask({
      id: event.id,
      data: { startDate: start, dueDate: end, endDate: end }
    });
  };

  const eventStyleGetter = (event: any) => {
    const isMilestone = event.isMilestone;
    const style = {
      backgroundColor: isMilestone ? '#ef4444' : '#1e293b',
      borderRadius: '0px',
      opacity: 0.9,
      color: 'white',
      border: isMilestone ? '2px solid #991b1b' : '2px solid #0f172a',
      display: 'block',
      boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)'
    };
    return { style };
  };

  if (isLoading) return <div className="p-10 text-center font-bold">Loading Calendar...</div>;

  return (
    <div className="bg-card border-2 border-border p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)] overflow-x-auto">
      <div className="h-[800px] min-w-[800px]">
      <DnDCalendar
        localizer={localizer}
        events={events}
        onEventDrop={onEventDrop}
        onEventResize={onEventResize}
        onSelectEvent={(event: any) => setSelectedTaskId(event.id)}
        startAccessor={(event: any) => event.start}
        endAccessor={(event: any) => event.end}
        style={{ height: '100%' }}
        eventPropGetter={eventStyleGetter}
        resizable
        className="font-sans font-semibold"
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

export default CalendarView;
