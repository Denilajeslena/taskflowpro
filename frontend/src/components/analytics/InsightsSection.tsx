import { useAnalyticsSummary } from '../../lib/hooks/useAnalytics';
import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';

export const InsightsSection = ({ projectId }: { projectId: string }) => {
  const { data: summary, isLoading } = useAnalyticsSummary(projectId);

  if (isLoading || !summary) return null;

  const insights = [];
  
  if (summary.overdueTasks > 0) {
    insights.push(`${summary.overdueTasks} tasks are currently overdue. Attention is required.`);
  }
  
  if (summary.completionPercentage > 0) {
    insights.push(`The project is ${summary.completionPercentage}% complete based on estimated hours.`);
  }
  
  if (summary.health === 'At Risk' || summary.health === 'Delayed') {
    insights.push(`Project is marked as ${summary.health} due to a high volume of overdue or unresolved tasks.`);
  } else {
    insights.push('Project is progressing healthily. Keep up the good work.');
  }

  return (
    <div className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] mb-8">
      <h3 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2 mb-4">
        <Lightbulb className="w-5 h-5 text-primary" /> AI Insights
      </h3>
      <div className="space-y-3">
        {insights.map((text, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="flex items-start gap-3 p-3 bg-secondary/30 border-l-4 border-primary"
          >
            <p className="text-sm font-semibold text-foreground/80">{text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
