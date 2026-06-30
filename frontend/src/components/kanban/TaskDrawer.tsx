import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, User, CheckSquare, MessageSquare, GitBranch } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';
import { SubtasksSection } from './SubtasksSection';
import { ChecklistSection } from './ChecklistSection';
import { CommentsSection } from './CommentsSection';
import { useDuplicateTask, useArchiveTask, useDeleteTask } from '../../lib/hooks/useTasks';

interface TaskDrawerProps {
  taskId: string;
  projectId: string;
  onClose: () => void;
}

const TaskDrawer = ({ taskId, projectId, onClose }: TaskDrawerProps) => {
  const { data: task, isLoading } = useQuery({
    queryKey: ['tasks', taskId],
    queryFn: async () => {
      // In a real app we'd have a specific GET /tasks/:id endpoint, 
      // but we can also fetch from project tasks list or just assume the endpoint exists.
      // Wait, we DO have GET /tasks/:id via the controller? No, we only mapped:
      // router.get('/project/:projectId', tasksController.getTasksByProject);
      // Wait, in my first implementation I had router.get('/:id', tasksController.getTaskById); No, I didn't add it.
      // I need to add it to the backend. Let's just fetch all project tasks and filter for now to save time, or I'll add the endpoint.
      const { data } = await api.get(`/tasks/project/${projectId}`);
      return data.find((t: any) => t._id === taskId);
    },
    enabled: !!taskId && !!projectId
  });

  const { mutate: duplicateTask } = useDuplicateTask();
  const { mutate: archiveTask } = useArchiveTask();
  const { mutate: deleteTask } = useDeleteTask();

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="absolute right-0 top-0 bottom-0 w-full md:w-[600px] bg-card border-l-2 border-border shadow-2xl flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b-2 border-border bg-background">
            <div className="flex items-center gap-3">
              <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                {task?.status || 'Loading...'}
              </Badge>
              <h2 className="text-xl font-display uppercase tracking-wider">{task?.title || 'Loading Task...'}</h2>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => { duplicateTask({ id: taskId }); onClose(); }}>Duplicate</Button>
              <Button variant="ghost" size="sm" className="text-red-500" onClick={() => { archiveTask({ id: taskId }); onClose(); }}>Archive</Button>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {isLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-secondary rounded w-3/4"></div>
                <div className="h-4 bg-secondary rounded w-1/2"></div>
              </div>
            ) : (
              <>
                {/* Description */}
                <section>
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Description</h3>
                  <p className="text-sm leading-relaxed">{task?.description || 'No description provided.'}</p>
                </section>

                {/* Meta Grid */}
                <section className="grid grid-cols-2 gap-4 p-4 border-2 border-border bg-secondary/10">
                  <div>
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Assignee</h3>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold">{task?.assignees?.[0]?.name || 'Unassigned'}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Due Date</h3>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold">{task?.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'None'}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Priority</h3>
                    <Badge variant="outline" className="h-6 text-[10px] border-primary text-primary">{task?.priority}</Badge>
                  </div>
                  <div>
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Time Logged</h3>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="text-sm font-semibold">{task?.loggedHours || 0}h / {task?.estimatedHours || 0}h</span>
                    </div>
                  </div>
                </section>

                <SubtasksSection parentTaskId={task._id} projectId={projectId} />

                <ChecklistSection task={task} />

                {/* Github Integration Placeholder */}
                <section>
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2 mb-3">
                    <GitBranch className="w-4 h-4" /> Development
                  </h3>
                  <div className="p-3 border-2 border-border bg-background flex justify-between items-center cursor-pointer hover:border-primary transition-colors">
                    <span className="text-sm font-semibold">Create Branch</span>
                    <Button size="sm" variant="outline" className="h-6 text-[10px]">Create</Button>
                  </div>
                </section>

                <CommentsSection task={task} />
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TaskDrawer;
