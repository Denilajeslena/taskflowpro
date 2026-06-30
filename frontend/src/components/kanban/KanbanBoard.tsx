import React, { useState, useEffect } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
} from '@dnd-kit/core';
import type { 
  DragStartEvent,
  DragOverEvent,
  DragEndEvent
} from '@dnd-kit/core';
import { 
  SortableContext, 
  arrayMove, 
  sortableKeyboardCoordinates 
} from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';
import { useTasksByProject, useBulkUpdateTasks, useCreateTask } from '../../lib/hooks/useTasks';
import { motion } from 'framer-motion';
import TaskDrawer from './TaskDrawer';
import TaskFilters from './TaskFilters';

const COLUMNS = ['Backlog', 'Todo', 'In Progress', 'Review', 'Done'];

const KanbanBoard = ({ projectId }: { projectId: string }) => {
  const { mutate: bulkUpdate } = useBulkUpdateTasks();
  const { mutate: createTask } = useCreateTask();
  
  const [filters, setFilters] = useState<any>({ 
    search: '',
  });

  const handleCreateTask = (title: string) => {
    createTask({ title, project: projectId, status: 'Backlog' }, {
      onSuccess: (data) => setSelectedTaskId(data._id)
    });
  };

  const { data: rawTasks = [], isLoading } = useTasksByProject(projectId, filters);

  // Local state for optimistic UI updates during drag
  const [tasks, setTasks] = useState<any[]>([]);
  const [activeTask, setActiveTask] = useState<any | null>(null);
  
  // State for Drawer
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Sync local state with server data
  useEffect(() => {
    console.log('KanbanBoard received rawTasks:', rawTasks.length, rawTasks.map((t: any) => ({ id: t._id, title: t.title, status: t.status })));
    setTasks(rawTasks);
  }, [rawTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t._id === active.id);
    setActiveTask(task || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveTask) return;

    // Dropping a Task over another Task
    if (isActiveTask && isOverTask) {
      setTasks(prev => {
        const activeIndex = prev.findIndex(t => t._id === activeId);
        const overIndex = prev.findIndex(t => t._id === overId);
        
        if (prev[activeIndex].status !== prev[overIndex].status) {
          const newTasks = [...prev];
          newTasks[activeIndex].status = prev[overIndex].status;
          return arrayMove(newTasks, activeIndex, overIndex);
        }
        return arrayMove(prev, activeIndex, overIndex);
      });
    }

    // Dropping a Task over an empty Column
    if (isActiveTask && isOverColumn) {
      setTasks(prev => {
        const activeIndex = prev.findIndex(t => t._id === activeId);
        const newTasks = [...prev];
        newTasks[activeIndex].status = overId;
        return arrayMove(newTasks, activeIndex, activeIndex);
      });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    // Compute new positions to save to backend
    const updates = tasks.map((t, index) => ({
      _id: t._id,
      position: index,
      status: t.status
    }));

    bulkUpdate({ projectId, updates });
  };

  if (isLoading) {
    return <div className="p-10 text-center font-bold">Loading Board...</div>;
  }

  return (
    <div className="flex flex-col h-full space-y-6">
      <TaskFilters filters={filters} setFilters={setFilters} onCreateTask={handleCreateTask} />
      
      <div className="flex-1 overflow-x-auto pb-4 scrollbar-hide">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 h-full min-h-[600px] items-start">
            {COLUMNS.map(colId => {
              const columnTasks = tasks.filter(t => t.status === colId);
              return (
                <KanbanColumn key={colId} id={colId} title={colId} tasks={columnTasks}>
                  <SortableContext items={columnTasks.map(t => t._id)}>
                    {columnTasks.map(task => (
                      <TaskCard 
                        key={task._id} 
                        task={task} 
                        onClick={() => setSelectedTaskId(task._id)}
                      />
                    ))}
                  </SortableContext>
                </KanbanColumn>
              );
            })}
          </div>

          <DragOverlay>
            {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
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

export default KanbanBoard;
