import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: any[];
  children: React.ReactNode;
}

const KanbanColumn = ({ id, title, tasks, children }: KanbanColumnProps) => {
  const { setNodeRef } = useSortable({
    id,
    data: { type: 'Column' }
  });

  return (
    <div 
      ref={setNodeRef}
      className="flex flex-col flex-shrink-0 w-80 bg-secondary/30 rounded-none border-2 border-border h-full max-h-full"
    >
      <div className="p-4 border-b-2 border-border bg-card flex justify-between items-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] mb-4 -mt-2 -ml-2 hover:-translate-y-1 transition-transform">
        <h3 className="font-display uppercase tracking-wider text-lg">{title}</h3>
        <div className="bg-background text-foreground text-xs font-bold px-2 py-1 border-2 border-border">
          {tasks.length}
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-4 min-h-[150px]">
        {children}
      </div>
    </div>
  );
};

export default KanbanColumn;
