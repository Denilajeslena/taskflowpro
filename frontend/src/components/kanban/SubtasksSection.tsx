import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

export const SubtasksSection = ({ parentTaskId, projectId }: { parentTaskId: string, projectId: string }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const queryClient = useQueryClient();

  const { data: subtasks = [], isLoading } = useQuery({
    queryKey: ['subtasks', parentTaskId],
    queryFn: async () => {
      const { data } = await api.get(`/tasks/project/${projectId}`, {
        params: { parentTask: parentTaskId }
      });
      return data;
    },
    enabled: !!parentTaskId && !!projectId
  });

  const createSubtask = useMutation({
    mutationFn: async (title: string) => {
      const { data } = await api.post('/tasks', {
        title,
        project: projectId,
        parentTask: parentTaskId,
        status: 'Todo',
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subtasks', parentTaskId] });
      setNewTaskTitle('');
      toast.success('Subtask added');
    }
  });

  const toggleSubtask = useMutation({
    mutationFn: async ({ id, status }: { id: string, status: string }) => {
      const { data } = await api.put(`/tasks/${id}`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subtasks', parentTaskId] });
    }
  });

  const deleteSubtask = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subtasks', parentTaskId] });
    }
  });

  if (isLoading) return <div>Loading subtasks...</div>;

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Subtasks</h3>
      <div className="space-y-2">
        {subtasks.map((st: any) => (
          <div key={st._id} className="flex items-center gap-3 p-2 border-2 border-border bg-background group hover:border-primary transition-colors">
            <input 
              type="checkbox" 
              checked={st.status === 'Done'} 
              onChange={() => toggleSubtask.mutate({ id: st._id, status: st.status === 'Done' ? 'Todo' : 'Done' })}
              className="w-4 h-4 accent-primary cursor-pointer"
            />
            <span className={`flex-1 text-sm ${st.status === 'Done' ? 'line-through text-muted-foreground' : ''}`}>
              {st.title}
            </span>
            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => deleteSubtask.mutate(st._id)}>
              <X className="w-3 h-3 text-red-500" />
            </Button>
          </div>
        ))}
      </div>
      
      <form onSubmit={(e) => { e.preventDefault(); if (newTaskTitle.trim()) createSubtask.mutate(newTaskTitle); }} className="flex gap-2">
        <Input 
          value={newTaskTitle} 
          onChange={(e) => setNewTaskTitle(e.target.value)} 
          placeholder="Add a subtask..." 
          className="flex-1 bg-background h-8 text-sm"
        />
        <Button type="submit" size="sm" className="h-8" disabled={createSubtask.isPending || !newTaskTitle.trim()}>
          <Plus className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
};
