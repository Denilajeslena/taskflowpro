import { useAnalyticsBurndown } from '../../lib/hooks/useAnalytics';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

export const BurndownChart = ({ projectId }: { projectId: string }) => {
  const { data, isLoading } = useAnalyticsBurndown(projectId);

  if (isLoading) return <div className="h-64 bg-secondary animate-pulse" />;
  if (!data || data.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] mb-8"
    >
      <h3 className="text-lg font-bold uppercase tracking-wider mb-6">Sprint Burndown (Est. Hours)</h3>
      <div className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="date" stroke="#64748b" tick={{ fill: '#94a3b8' }} />
            <YAxis stroke="#64748b" tick={{ fill: '#94a3b8' }} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff', borderRadius: 0 }} 
            />
            <Area type="stepAfter" dataKey="remaining" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};
