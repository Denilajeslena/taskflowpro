import React from 'react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Search, Filter, ArrowDownAZ } from 'lucide-react';

interface TaskFiltersProps {
  filters: any;
  setFilters: React.Dispatch<React.SetStateAction<any>>;
  onCreateTask?: (title: string) => void;
}

const TaskFilters = ({ filters, setFilters, onCreateTask }: TaskFiltersProps) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-center justify-between p-4 bg-card border-2 border-border shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
      <div className="relative w-full md:w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          className="pl-10 h-10 w-full bg-background" 
          placeholder="Search tasks..." 
          value={filters.search || ''}
          onChange={(e) => setFilters((prev: any) => ({ ...prev, search: e.target.value }))}
        />
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
        <Button variant="outline" size="sm" className="gap-2 h-10 whitespace-nowrap bg-background">
          <Filter className="w-4 h-4" /> Status
        </Button>
        <Button variant="outline" size="sm" className="gap-2 h-10 whitespace-nowrap bg-background">
          <Filter className="w-4 h-4" /> Priority
        </Button>
        <Button variant="outline" size="sm" className="gap-2 h-10 whitespace-nowrap bg-background">
          <ArrowDownAZ className="w-4 h-4" /> Sort
        </Button>
        <div className="w-px h-6 bg-border mx-2 hidden md:block"></div>
        <Button size="sm" className="h-10 whitespace-nowrap bg-primary text-white" onClick={() => {
          const title = window.prompt('Enter task title:');
          if (title) {
            if (onCreateTask) onCreateTask(title);
          }
        }}>
          + New Task
        </Button>
      </div>
    </div>
  );
};

export default TaskFilters;
