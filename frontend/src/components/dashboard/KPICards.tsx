import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { Briefcase, CheckCircle2, Clock, Users, Target, AlertCircle, FolderKanban } from 'lucide-react';
import { motion } from 'framer-motion';
import { useWorkspaces } from '../../lib/hooks/useWorkspaces';
import { useUIStore } from '../../store/useUIStore';
import { useWorkspaceSummary } from '../../lib/hooks/useAnalytics';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

const KPICards = () => {
  const { data: workspaces, isLoading: workspacesLoading } = useWorkspaces();
  const selectedWorkspaceId = useUIStore(state => state.selectedWorkspaceId);
  const workspaceId = selectedWorkspaceId || (workspaces && workspaces.length > 0 ? workspaces[0]._id : null);

  const { data: summary, isLoading: summaryLoading } = useWorkspaceSummary(workspaceId);

  if (workspacesLoading || summaryLoading) {
    return <div className="text-center py-4 text-xs font-bold text-muted-foreground animate-pulse">Loading KPIs...</div>;
  }

  if (!summary) return null;

  const kpiData = [
    { title: "Active Projects", value: summary.activeProjects.toString(), trend: "In progress", icon: Briefcase, color: "text-blue-500" },
    { title: "Completed Projects", value: summary.completedProjects.toString(), trend: "Successfully delivered", icon: CheckCircle2, color: "text-emerald-500" },
    { title: "Overdue Projects", value: summary.overdueProjects.toString(), trend: summary.overdueProjects > 0 ? "Needs attention" : "None overdue", icon: AlertCircle, color: "text-destructive" },
    { title: "Completed Tasks", value: summary.completedTasks.toString(), trend: `Out of ${summary.totalTasks} total tasks`, icon: Target, color: "text-emerald-400" },
    { title: "Team Members", value: summary.teamMembers.toString(), trend: "Across active projects", icon: Users, color: "text-purple-500" },
    { title: "Upcoming Deadlines", value: summary.upcomingDeadlines.toString(), trend: "In the next 7 days", icon: Clock, color: "text-primary" },
  ];

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8"
    >
      {kpiData.map((kpi, index) => (
        <motion.div key={index} variants={item}>
          <Card className="h-full border-t-4 hover:border-t-primary transition-colors">
            <CardContent className="p-5 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-none border-2 border-border bg-background ${kpi.color}`}>
                  <kpi.icon size={20} strokeWidth={2.5} />
                </div>
              </div>
              <div>
                <p className="text-3xl font-display uppercase tracking-tighter">{kpi.value}</p>
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mt-1 mb-2">{kpi.title}</h3>
                <p className="text-xs font-medium text-muted-foreground border-t-2 border-border pt-2">
                  {kpi.trend}
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default KPICards;
