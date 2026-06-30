import React, { useState } from 'react';
import { useUpdateTask } from '../../lib/hooks/useTasks';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Plus, X, CheckSquare } from 'lucide-react';
import { Progress } from '../ui/Progress';
import toast from 'react-hot-toast';

export const ChecklistSection = ({ task }: { task: any }) => {
  const [newItemTitle, setNewItemTitle] = useState('');
  const { mutate: updateTask } = useUpdateTask();

  const checklist = task.checklist || [];
  const completedCount = checklist.filter((item: any) => item.isCompleted).length;
  const progressPercent = checklist.length > 0 ? (completedCount / checklist.length) * 100 : 0;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;

    const newChecklist = [...checklist, { title: newItemTitle, isCompleted: false }];
    updateTask({ id: task._id, data: { checklist: newChecklist } }, {
      onSuccess: () => {
        setNewItemTitle('');
        toast.success('Checklist item added');
      }
    });
  };

  const handleToggleItem = (index: number) => {
    const newChecklist = [...checklist];
    newChecklist[index].isCompleted = !newChecklist[index].isCompleted;
    updateTask({ id: task._id, data: { checklist: newChecklist } });
  };

  const handleDeleteItem = (index: number) => {
    const newChecklist = checklist.filter((_: any, i: number) => i !== index);
    updateTask({ id: task._id, data: { checklist: newChecklist } });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <CheckSquare className="w-4 h-4" /> Checklist
        </h3>
        <span className="text-xs font-bold text-muted-foreground">{completedCount}/{checklist.length}</span>
      </div>
      
      {checklist.length > 0 && (
        <Progress value={progressPercent} className="h-1.5" indicatorClassName={progressPercent === 100 ? 'bg-green-500' : 'bg-primary'} />
      )}

      <div className="space-y-2">
        {checklist.map((item: any, index: number) => (
          <div key={item._id || index} className="flex items-center gap-3 p-2 border-2 border-border bg-background group hover:border-primary transition-colors">
            <input 
              type="checkbox" 
              checked={item.isCompleted} 
              onChange={() => handleToggleItem(index)}
              className="w-4 h-4 accent-primary cursor-pointer"
            />
            <span className={`flex-1 text-sm ${item.isCompleted ? 'line-through text-muted-foreground' : ''}`}>
              {item.title}
            </span>
            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeleteItem(index)}>
              <X className="w-3 h-3 text-red-500" />
            </Button>
          </div>
        ))}
      </div>
      
      <form onSubmit={handleAddItem} className="flex gap-2">
        <Input 
          value={newItemTitle} 
          onChange={(e) => setNewItemTitle(e.target.value)} 
          placeholder="Add checklist item..." 
          className="flex-1 bg-background h-8 text-sm"
        />
        <Button type="submit" size="sm" className="h-8" disabled={!newItemTitle.trim()}>
          <Plus className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
};
