import React, { useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format } from 'date-fns/format';
import { parse } from 'date-fns/parse';
import { startOfWeek } from 'date-fns/startOfWeek';
import { getDay } from 'date-fns/getDay';
import { enUS } from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { useTasksByProject, useUpdateTask } from '../../lib/hooks/useTasks';
import { useMilestones } from '../../lib/hooks/useMilestones';
import { useSprints } from '../../lib/hooks/useSprints';
import toast from 'react-hot-toast';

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

interface CalendarViewProps {
  projectId: string;
}

const CalendarView = ({ projectId }: CalendarViewProps) => {
  const { data: tasks, isLoading: tasksLoading } = useTasksByProject(projectId);
  const { data: milestones, isLoading: milestonesLoading } = useMilestones(projectId);
  const { data: sprints, isLoading: sprintsLoading } = useSprints(projectId);
  const updateTask = useUpdateTask();

  if (tasksLoading || milestonesLoading || sprintsLoading) {
    return <div className="text-muted-foreground p-8 text-center animate-pulse">Loading Calendar...</div>;
  }

  // Combine tasks, milestones, and sprints into events
  const events: any[] = [];

  tasks?.forEach((task: any) => {
    if (task.dueDate || task.startDate) {
      events.push({
        id: task._id,
        title: task.title,
        start: new Date(task.startDate || task.dueDate),
        end: new Date(task.dueDate || task.startDate),
        type: 'task',
        resource: task,
      });
    }
  });

  milestones?.forEach((milestone: any) => {
    if (milestone.dueDate) {
      events.push({
        id: milestone._id,
        title: `🏆 ${milestone.title}`,
        start: new Date(milestone.dueDate),
        end: new Date(milestone.dueDate),
        allDay: true,
        type: 'milestone',
        resource: milestone,
      });
    }
  });

  sprints?.forEach((sprint: any) => {
    if (sprint.startDate && sprint.endDate) {
      events.push({
        id: sprint._id,
        title: `🏃 ${sprint.name}`,
        start: new Date(sprint.startDate),
        end: new Date(sprint.endDate),
        allDay: true,
        type: 'sprint',
        resource: sprint,
      });
    }
  });

  const eventStyleGetter = (event: any) => {
    let backgroundColor = '#ef4444'; // default red accent
    if (event.type === 'milestone') backgroundColor = '#eab308'; // yellow
    if (event.type === 'sprint') backgroundColor = '#3b82f6'; // blue
    if (event.type === 'task' && event.resource.status === 'Done') backgroundColor = '#22c55e'; // green

    return {
      style: {
        backgroundColor,
        borderRadius: '4px',
        opacity: 0.9,
        color: 'white',
        border: '0px',
        display: 'block'
      }
    };
  };

  const handleEventDrop = async ({ event, start, end }: any) => {
    if (event.type !== 'task') {
       toast.error('Only tasks can be rescheduled via drag and drop currently.');
       return;
    }

    try {
      await updateTask.mutateAsync({
        id: event.id,
        data: { startDate: start.toISOString(), dueDate: end.toISOString() }
      });
      toast.success('Task rescheduled successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reschedule task');
    }
  };

  return (
    <div className="bg-card border border-border/50 rounded-xl p-6 h-[800px]">
      <style>{`
        .rbc-calendar { font-family: inherit; color: white; }
        .rbc-toolbar button { color: white; }
        .rbc-toolbar button.rbc-active { background-color: #ef4444; color: white; }
        .rbc-toolbar button:hover { background-color: #ef4444; color: white; }
        .rbc-header { padding: 10px 0; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; font-size: 0.8rem; border-bottom: 1px solid #333; border-left: 1px solid #333; }
        .rbc-month-view, .rbc-time-view, .rbc-agenda-view { border: 1px solid #333; border-radius: 8px; overflow: hidden; }
        .rbc-day-bg { border-left: 1px solid #333; }
        .rbc-month-row { border-top: 1px solid #333; }
        .rbc-off-range-bg { background-color: #111; }
        .rbc-today { background-color: rgba(239, 68, 68, 0.1); }
      `}</style>
      
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: '100%' }}
        eventPropGetter={eventStyleGetter}
        views={['month', 'week', 'day', 'agenda']}
      />
    </div>
  );
};

export default CalendarView;
