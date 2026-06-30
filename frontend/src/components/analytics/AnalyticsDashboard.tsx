import { ExecutiveSummary } from './ExecutiveSummary';
import { InsightsSection } from './InsightsSection';
import { ProductivityCharts } from './ProductivityCharts';
import { TeamWorkload } from './TeamWorkload';
import { BurndownChart } from './BurndownChart';
import { Button } from '../ui/Button';
import { Download } from 'lucide-react';
import { exportTasksToPDF, exportTasksToCSV } from '../../lib/exportUtils';
import { useTasksByProject } from '../../lib/hooks/useTasks';

interface AnalyticsDashboardProps {
  projectId: string;
}

const AnalyticsDashboard = ({ projectId }: AnalyticsDashboardProps) => {
  const { data: tasks = [] } = useTasksByProject(projectId);

  const handleExportPDF = () => {
    exportTasksToPDF(tasks, 'Project');
  };

  const handleExportCSV = () => {
    exportTasksToCSV(tasks, 'Project');
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-display uppercase tracking-wider">Analytics & Reporting</h2>
        <div className="flex gap-4">
          <Button variant="outline" onClick={handleExportCSV} className="text-xs font-bold uppercase tracking-wider">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </Button>
          <Button onClick={handleExportPDF} className="text-xs font-bold uppercase tracking-wider">
            <Download className="w-4 h-4 mr-2" /> Export PDF
          </Button>
        </div>
      </div>

      <ExecutiveSummary projectId={projectId} />
      <InsightsSection projectId={projectId} />
      <ProductivityCharts projectId={projectId} />
      <TeamWorkload projectId={projectId} />
      <BurndownChart projectId={projectId} />
    </div>
  );
};

export default AnalyticsDashboard;
