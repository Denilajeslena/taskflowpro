import { useAnalyticsTeam } from '../../lib/hooks/useAnalytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export const TeamWorkload = ({ projectId }: { projectId: string }) => {
  const { data, isLoading } = useAnalyticsTeam(projectId);

  if (isLoading) return <div className="h-64 bg-secondary animate-pulse" />;
  if (!data || data.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] mb-8"
    >
      <h3 className="text-lg font-bold uppercase tracking-wider mb-6">Team Workload Distribution</h3>
      <div className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#94a3b8' }} />
            <YAxis yAxisId="left" orientation="left" stroke="#64748b" tick={{ fill: '#94a3b8' }} />
            <YAxis yAxisId="right" orientation="right" stroke="#64748b" tick={{ fill: '#94a3b8' }} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff', borderRadius: 0 }} 
              cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
            />
            <Legend />
            <Bar yAxisId="left" dataKey="tasksCount" name="Task Count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar yAxisId="right" dataKey="estimatedHours" name="Est. Hours" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};
