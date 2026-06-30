import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { motion } from 'framer-motion';
import { useWorkspaces } from '../../lib/hooks/useWorkspaces';
import { useUIStore } from '../../store/useUIStore';
import { useWorkspaceAnalytics } from '../../lib/hooks/useAnalytics';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--foreground))', 'hsl(var(--muted-foreground))', 'hsl(var(--border))'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border-2 border-border p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
        <p className="font-bold uppercase tracking-wider mb-1">{label}</p>
        <p className="text-primary font-display text-xl">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const AnalyticsCharts = () => {
  const { data: workspaces, isLoading: workspacesLoading } = useWorkspaces();
  const selectedWorkspaceId = useUIStore(state => state.selectedWorkspaceId);
  const workspaceId = selectedWorkspaceId || (workspaces && workspaces.length > 0 ? workspaces[0]._id : null);

  const { data: analytics, isLoading: analyticsLoading } = useWorkspaceAnalytics(workspaceId);

  if (workspacesLoading || analyticsLoading) {
    return <div className="text-muted-foreground p-8 text-center animate-pulse">Loading Analytics...</div>;
  }

  if (!analytics) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
    >
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Task Completion Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              {analytics.completionTrend.length > 0 ? (
                <LineChart data={analytics.completionTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{fontFamily: 'Inter', fontWeight: 600, fontSize: 12}} />
                  <YAxis stroke="hsl(var(--muted-foreground))" tick={{fontFamily: 'Inter', fontWeight: 600, fontSize: 12}} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line 
                    type="monotone" 
                    dataKey="completed" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={4} 
                    dot={{ fill: 'hsl(var(--primary))', r: 6, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                  />
                </LineChart>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground font-bold">No tasks completed yet.</div>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Global Task Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full mt-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              {analytics.statusDistribution.length > 0 ? (
                <PieChart>
                  <Pie
                    data={analytics.statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {analytics.statusDistribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" height={36} iconType="square" wrapperStyle={{ fontFamily: 'Inter', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase' }}/>
                </PieChart>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground font-bold">No data available.</div>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AnalyticsCharts;
