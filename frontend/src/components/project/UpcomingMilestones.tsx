import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Progress } from '../ui/Progress';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Calendar } from 'lucide-react';

const UpcomingMilestones = ({ milestones }: { milestones: any[] }) => {
  return (
    <Card className="h-full">
      <CardHeader className="py-4">
        <CardTitle className="text-xl">Milestones</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {milestones && milestones.map((milestone) => (
          <div key={milestone._id} className="p-4 border-2 border-border bg-card group hover:-translate-y-1 hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] transition-all">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">
                {milestone.title}
              </h4>
              <Badge variant={milestone.status === 'Completed' ? 'default' : milestone.status === 'In Progress' ? 'outline' : 'secondary'} className={`text-[10px] ${milestone.status === 'Completed' ? 'bg-green-600 text-white hover:bg-green-700' : milestone.status === 'In Progress' ? 'text-blue-500 border-blue-500' : ''}`}>
                {milestone.status}
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold mb-3">
              <Calendar className="w-3 h-3" />
              <span>Due: {milestone.dueDate ? new Date(milestone.dueDate).toLocaleDateString() : 'TBD'}</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-bold">
                <span>Progress</span>
                <span>{milestone.progress}%</span>
              </div>
              <Progress value={milestone.progress} className="h-1.5" indicatorClassName={milestone.progress === 100 ? 'bg-green-500' : 'bg-primary'} />
            </div>
            {milestone.assignee && (
              <div className="flex items-center gap-2 mt-3 pt-3 border-t-2 border-border/50">
                <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Responsible:</span>
                <div className="flex items-center gap-2 ml-auto">
                  <span className="text-xs font-bold">{milestone.assignee.name || 'User'}</span>
                  <Avatar className="w-5 h-5 border border-border">
                    <AvatarImage src={milestone.assignee.avatar} />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                </div>
              </div>
            )}
          </div>
        ))}
        {(!milestones || milestones.length === 0) && (
          <p className="text-sm text-muted-foreground">No upcoming milestones.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default UpcomingMilestones;
