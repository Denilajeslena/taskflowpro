import React from 'react';
import { useProjectWorkload } from '../../lib/hooks/useProjects';

const WorkloadPlanning = ({ projectId }: { projectId: string }) => {
  const { data: workload, isLoading } = useProjectWorkload(projectId);

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading Workload Data...</div>;

  return (
    <div className="bg-card border border-border/50 rounded-xl p-6">
      <h3 className="text-xl font-bold mb-6">Team Workload Planning</h3>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/50">
              <th className="text-left py-4 px-4 font-medium text-muted-foreground">Member</th>
              <th className="text-left py-4 px-4 font-medium text-muted-foreground">Assigned Tasks</th>
              <th className="text-left py-4 px-4 font-medium text-muted-foreground">Est. Hours</th>
              <th className="text-left py-4 px-4 font-medium text-muted-foreground">Remaining</th>
              <th className="text-left py-4 px-4 font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {workload?.map((w: any) => (
              <tr key={w.user._id} className="border-b border-border/50 last:border-0 hover:bg-background/50 transition-colors">
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    {w.user.avatar ? (
                      <img src={w.user.avatar} alt={w.user.name} className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                        {w.user.name?.charAt(0)}
                      </div>
                    )}
                    <span className="font-medium">{w.user.name}</span>
                  </div>
                </td>
                <td className="py-4 px-4 text-muted-foreground">{w.assignedTasks}</td>
                <td className="py-4 px-4 text-muted-foreground">{w.estimatedHours.toFixed(1)}h</td>
                <td className="py-4 px-4 font-medium">{w.remainingHours.toFixed(1)}h</td>
                <td className="py-4 px-4">
                  {w.isOverloaded ? (
                    <span className="px-2 py-1 rounded-full bg-red-500/20 text-red-500 text-xs font-semibold uppercase tracking-wider">
                      Overloaded (&gt;{w.maxHours}h)
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-500 text-xs font-semibold uppercase tracking-wider">
                      Available
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {(!workload || workload.length === 0) && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-muted-foreground">
                  No workload data available. Assign tasks with estimated hours.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WorkloadPlanning;
