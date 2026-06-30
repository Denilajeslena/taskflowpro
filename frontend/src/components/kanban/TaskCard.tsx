import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { MessageSquare, Paperclip, Calendar } from 'lucide-react';
import { Progress } from '../ui/Progress';

interface TaskCardProps {
  task: any;
  onClick?: () => void;
  isOverlay?: boolean;
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'Critical': return 'bg-red-600 text-white border-red-800';
    case 'High': return 'text-red-600 border-red-600';
    case 'Medium': return 'text-orange-500 border-orange-500';
    case 'Low': return 'text-blue-500 border-blue-500';
    default: return 'text-foreground border-border';
  }
};

const TaskCard = ({ task, onClick, isOverlay }: TaskCardProps) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task._id,
    data: { type: 'Task', task }
  });

  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  const checklistCompleted = task.checklist?.filter((item: any) => item.isCompleted).length || 0;
  const checklistTotal = task.checklist?.length || 0;
  const progressPercent = checklistTotal > 0 ? (checklistCompleted / checklistTotal) * 100 : (task.status === 'Completed' ? 100 : 0);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`bg-card border-2 border-border p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] transition-all cursor-grab active:cursor-grabbing hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[6px_6px_0px_0px_rgba(255,255,255,0.1)] ${isDragging ? 'opacity-50 scale-105 shadow-xl rotate-2' : ''} ${isOverlay ? 'scale-105 shadow-xl rotate-3 cursor-grabbing' : ''}`}
    >
      <div className="flex justify-between items-start mb-3 gap-2">
        <h4 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors flex-1">{task.title}</h4>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Badge variant={task.priority === 'Critical' ? 'default' : 'outline'} className={`text-[10px] py-0 px-1.5 h-5 ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </Badge>
        {task.labels?.map((label: string) => (
          <Badge key={label} variant="secondary" className="text-[10px] py-0 px-1.5 h-5 bg-secondary/50">
            {label}
          </Badge>
        ))}
      </div>

      {checklistTotal > 0 && (
        <div className="space-y-1.5 mb-4">
          <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            <span>Checklist</span>
            <span>{checklistCompleted}/{checklistTotal}</span>
          </div>
          <Progress value={progressPercent} className="h-1.5" indicatorClassName={progressPercent === 100 ? 'bg-green-500' : 'bg-primary'} />
        </div>
      )}

      <div className="flex items-center justify-between mt-auto pt-4 border-t-2 border-border/50">
        <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground">
          {task.dueDate && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            <span>{task.comments?.length || 0}</span>
          </div>
          <div className="flex items-center gap-1">
            <Paperclip className="w-3 h-3" />
            <span>{task.attachments?.length || 0}</span>
          </div>
        </div>

        <div className="flex items-center -space-x-2">
          {task.assignees?.map((member: any) => (
            <Avatar key={member._id} className="w-6 h-6 border-2 border-card">
              <AvatarImage src={member.avatar} />
              <AvatarFallback className="text-[8px]">{member.name ? member.name.charAt(0) : 'U'}</AvatarFallback>
            </Avatar>
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(TaskCard);
