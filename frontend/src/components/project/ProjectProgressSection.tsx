import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Progress } from '../ui/Progress';

const ProjectProgressSection = ({ project }: { project: any }) => {
  if (!project) return null;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-xl">Progress Tracker</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        <div>
          <div className="flex justify-between items-end mb-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Overall Completion</p>
              <p className="text-3xl font-display mt-1">{project.progress || 0}%</p>
            </div>
            <p className="text-sm font-bold text-muted-foreground">{100 - (project.progress || 0)}% Remaining</p>
          </div>
          <Progress value={project.progress || 0} className="h-4 bg-secondary" indicatorClassName="bg-primary" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="flex justify-between items-end mb-2">
              <p className="text-sm font-bold">Current Sprint (Sprint 4)</p>
              <p className="text-sm font-bold text-muted-foreground">85%</p>
            </div>
            <Progress value={85} className="h-2 bg-secondary" indicatorClassName="bg-green-500" />
            <p className="text-xs text-muted-foreground mt-2 font-semibold">Ends in 2 days</p>
          </div>

          <div>
            <div className="flex justify-between items-end mb-2">
              <p className="text-sm font-bold">Phase 2 Milestone</p>
              <p className="text-sm font-bold text-muted-foreground">42%</p>
            </div>
            <Progress value={42} className="h-2 bg-secondary" indicatorClassName="bg-blue-500" />
            <p className="text-xs text-muted-foreground mt-2 font-semibold">Due Oct 28</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectProgressSection;
