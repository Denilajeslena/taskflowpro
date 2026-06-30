import { useAnalyticsSummary } from '../../lib/hooks/useAnalytics';
import { Activity, CheckCircle, Clock, HeartPulse } from 'lucide-react';
import { motion } from 'framer-motion';

export const ExecutiveSummary = ({ projectId }: { projectId: string }) => {
  const { data: summary, isLoading } = useAnalyticsSummary(projectId);

  if (isLoading) return <div className="h-32 bg-secondary animate-pulse" />;
  if (!summary) return null;

  const kpis = [
    { title: 'Active Tasks', value: summary.activeTasks, icon: Activity, color: 'text-blue-500' },
    { title: 'Completed Tasks', value: summary.completedTasks, icon: CheckCircle, color: 'text-green-500' },
    { title: 'Overdue Tasks', value: summary.overdueTasks, icon: Clock, color: 'text-orange-500' },
    { title: 'Project Health', value: summary.health, icon: HeartPulse, color: summary.health === 'Healthy' ? 'text-green-500' : 'text-red-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {kpis.map((kpi, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{kpi.title}</p>
            <p className="text-3xl font-display mt-2">{kpi.value}</p>
          </div>
          <kpi.icon className={`w-10 h-10 ${kpi.color} opacity-80`} />
        </motion.div>
      ))}
    </div>
  );
};
