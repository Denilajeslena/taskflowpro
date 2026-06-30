import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Progress } from '../ui/Progress';
import { Calendar as CalendarIcon, Clock, Hourglass } from 'lucide-react';
import { useProjects } from '../../lib/hooks/useProjects';
import { useNavigate } from 'react-router-dom';

const UpcomingDeadlines = () => {
  const navigate = useNavigate();
  const { data: projects, isLoading } = useProjects();

  if (isLoading) {
    return <div className="text-center py-4 font-bold">Loading deadlines...</div>;
  }

  // Filter projects with valid due dates, not completed, and sort by due date ascending
  const deadlines = projects
    ?.filter((p: any) => p.endDate && p.status !== 'Completed' && p.status !== 'Archived')
    .map((p: any) => {
      const days = Math.ceil((new Date(p.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return {
        ...p,
        daysLeft: days
      };
    })
    .sort((a: any, b: any) => a.daysLeft - b.daysLeft)
    .slice(0, 4) || [];

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Upcoming Deadlines</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 mt-4">
        {deadlines.length === 0 ? (
          <div className="text-center py-10 text-sm text-muted-foreground flex flex-col items-center justify-center">
            <Hourglass className="w-8 h-8 text-muted-foreground/50 mb-2" />
            <p>No upcoming project deadlines.</p>
          </div>
        ) : (
          deadlines.map((item: any) => {
            const dateStr = new Date(item.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const isOverdue = item.daysLeft < 0;
            return (
              <div key={item._id} className="group cursor-pointer" onClick={() => navigate(`/projects/${item._id}`)}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-bold text-lg leading-none group-hover:text-primary transition-colors">{item.name}</h4>
                    <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground font-semibold uppercase tracking-wider">
                      <span className="flex items-center gap-1"><CalendarIcon size={14} /> {dateStr}</span>
                      <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-500 font-bold' : 'text-primary'}`}>
                        <Clock size={14} /> {isOverdue ? `${Math.abs(item.daysLeft)} days overdue` : `${item.daysLeft} days left`}
                      </span>
                    </div>
                  </div>
                  <Badge variant={item.priority === 'High' || isOverdue ? 'destructive' : item.priority === 'Medium' ? 'default' : 'secondary'}>
                    {item.priority}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <Progress value={item.progress || 0} className="flex-1" />
                  <span className="font-display text-sm">{item.progress || 0}%</span>
                </div>
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
};

export default UpcomingDeadlines;
