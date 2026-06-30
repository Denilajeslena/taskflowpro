
import React from 'react';
const Kanban = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Kanban Board</h1>
      <div className="flex space-x-6 overflow-x-auto h-full">
        {['Backlog', 'Todo', 'In Progress', 'Review', 'Done'].map(col => (
          <div key={col} className="w-80 flex-shrink-0 bg-slate-100 dark:bg-slate-800 rounded-lg p-4">
            <h3 className="font-semibold mb-4">{col}</h3>
            <div className="bg-white dark:bg-slate-700 p-4 rounded shadow-sm mb-2 cursor-pointer border border-slate-200 dark:border-slate-600">
              <p>Sample Task</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default Kanban;
