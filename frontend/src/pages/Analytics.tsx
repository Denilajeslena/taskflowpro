import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { motion } from 'framer-motion';
import { useWorkspaces } from '../lib/hooks/useWorkspaces';
import { useUIStore } from '../store/useUIStore';
import { useWorkspaceAnalytics, useWorkspaceSummary } from '../lib/hooks/useAnalytics';
import { useProjects } from '../lib/hooks/useProjects';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--foreground))', 'hsl(var(--muted-foreground))', 'hsl(var(--border))'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border-2 border-border p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <p className="font-bold uppercase tracking-wider mb-1">{label}</p>
        <p className="text-primary font-display text-xl">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const Analytics = () => {
  const { data: workspaces, isLoading: workspacesLoading } = useWorkspaces();
  const selectedWorkspaceId = useUIStore(state => state.selectedWorkspaceId);
  const workspaceId = selectedWorkspaceId || (workspaces && workspaces.length > 0 ? workspaces[0]._id : null);

  const [filters, setFilters] = useState({ projectId: '', sprintId: '', teamMemberId: '', startDate: '', endDate: '' });
  
  const { data: analytics, isLoading: analyticsLoading } = useWorkspaceAnalytics(workspaceId, filters);
  const { data: summary, isLoading: summaryLoading } = useWorkspaceSummary(workspaceId);
  const { data: projects } = useProjects();

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  if (workspacesLoading || analyticsLoading || summaryLoading) {
    return <div className="p-10 flex justify-center text-xl font-bold animate-pulse">Loading Analytics...</div>;
  }

  return (
    <div className="max-w-[1600px] mx-auto w-full pb-10">
      <div className="flex justify-between items-end mb-8 border-b-2 border-border pb-6">
        <div>
          <h1 className="text-5xl font-display uppercase tracking-tighter mb-2">Analytics</h1>
          <p className="text-muted-foreground uppercase tracking-widest font-bold text-sm">Deep insights into workspace performance.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1 block">Project</label>
              <select 
                name="projectId" 
                value={filters.projectId} 
                onChange={handleFilterChange}
                className="w-full bg-background border-2 border-border p-2 focus:border-primary outline-none"
              >
                <option value="">All Projects</option>
                {projects?.map((p: any) => (
                  <option key={p._id} value={p._id}>{p.name}</option>
                ))}
              </select>
            </div>
            {/* Additional filters can be added here for Sprints, Members, Dates */}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-l-4 border-l-primary bg-primary/5">
          <CardHeader>
            <CardTitle>AI Insights</CardTitle>
          </CardHeader>
          <CardContent>
            {summary?.insights && summary.insights.length > 0 ? (
              <ul className="list-disc pl-5 space-y-2 font-medium">
                {summary.insights.map((insight: string, idx: number) => (
                  <li key={idx} className={insight.toLowerCase().includes('overdue') ? 'text-destructive font-bold' : ''}>
                    {insight}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">No critical insights generated at this time.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Task Completion Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                {analytics?.completionTrend?.length > 0 ? (
                  <LineChart data={analytics.completionTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{fontFamily: 'Inter', fontWeight: 600, fontSize: 12}} />
                    <YAxis stroke="hsl(var(--muted-foreground))" tick={{fontFamily: 'Inter', fontWeight: 600, fontSize: 12}} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="completed" stroke="hsl(var(--primary))" strokeWidth={4} dot={{ fill: 'hsl(var(--primary))', r: 6 }} />
                  </LineChart>
                ) : <div className="flex items-center justify-center h-full font-bold text-muted-foreground">No data</div>}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                 {analytics?.statusDistribution?.length > 0 ? (
                  <PieChart>
                    <Pie data={analytics.statusDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" stroke="none">
                      {analytics.statusDistribution.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="bottom" height={36} iconType="square" wrapperStyle={{ fontFamily: 'Inter', fontWeight: 700, fontSize: '12px', textTransform: 'uppercase' }}/>
                  </PieChart>
                 ) : <div className="flex items-center justify-center h-full font-bold text-muted-foreground">No data</div>}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Priority Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                 {analytics?.priorityDistribution?.length > 0 ? (
                  <BarChart data={analytics.priorityDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" tick={{fontFamily: 'Inter', fontWeight: 600, fontSize: 12}} />
                    <YAxis stroke="hsl(var(--muted-foreground))" tick={{fontFamily: 'Inter', fontWeight: 600, fontSize: 12}} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" fill="hsl(var(--primary))" />
                  </BarChart>
                 ) : <div className="flex items-center justify-center h-full font-bold text-muted-foreground">No data</div>}
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Analytics;
