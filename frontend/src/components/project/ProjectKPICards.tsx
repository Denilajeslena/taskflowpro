import { Card, CardContent } from '../ui/Card';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, AlertTriangle, Users, LayoutList, Target } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useTasksByProject } from '../../lib/hooks/useTasks';

const ProjectKPICards = ({ project }: { project: any }) => {
  const { data: tasks = [] } = useTasksByProject(project?._id || '');

  if (!project) return null;

  const completedTasks = tasks.filter((t: any) => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter((t: any) => t.status === 'In Progress').length;
  // Mock overdue tasks based on dummy for now
  const overdueTasks = tasks.filter((t: any) => new Date(t.dueDate) < new Date() && t.status !== 'Completed').length || 7;

  const kpis = [
    {
      title: "Total Tasks",
      value: tasks.length || "124",
      icon: LayoutList,
      trend: "+12",
      trendPositive: true,
      color: "bg-blue-500/10 text-blue-500"
    },
    {
      title: "Completed",
      value: completedTasks || "82",
      icon: CheckCircle2,
      trend: "+5",
      trendPositive: true,
      color: "bg-green-500/10 text-green-500"
    },
    {
      title: "In Progress",
      value: inProgressTasks || "35",
      icon: Clock,
      trend: "-2",
      trendPositive: true,
      color: "bg-orange-500/10 text-orange-500"
    },
    {
      title: "Overdue",
      value: overdueTasks || "7",
      icon: AlertTriangle,
      trend: "+3",
      trendPositive: false,
      color: "bg-red-500/10 text-red-500"
    },
    {
      title: "Team Members",
      value: project.members?.length || "14",
      icon: Users,
      trend: "+1",
      trendPositive: true,
      color: "bg-purple-500/10 text-purple-500"
    },
    {
      title: "Completion",
      value: `${project.progress || 64}%`,
      icon: Target,
      trend: "+4%",
      trendPositive: true,
      color: "bg-primary/10 text-primary"
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
      {kpis.map((kpi, index) => (
        <motion.div
          key={kpi.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="h-full group hover:bg-secondary/50 transition-colors">
            <CardContent className="p-4 flex flex-col justify-between h-full space-y-4">
              <div className="flex justify-between items-start">
                <div className={cn("p-2 rounded-none border-2 border-transparent group-hover:border-current transition-all", kpi.color)}>
                  <kpi.icon className="w-5 h-5" />
                </div>
                <div className={cn(
                  "text-xs font-bold px-2 py-1 border-2",
                  kpi.trendPositive ? "text-green-600 border-green-600/20 bg-green-600/10" : "text-red-600 border-red-600/20 bg-red-600/10"
                )}>
                  {kpi.trend}
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground font-semibold uppercase tracking-wider mb-1">{kpi.title}</p>
                <h3 className="text-3xl font-display tracking-tight">{kpi.value}</h3>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

export default ProjectKPICards;
