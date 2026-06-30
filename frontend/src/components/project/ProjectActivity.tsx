import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { CheckCircle2, MessageSquare, FileText, UserPlus, Clock } from 'lucide-react';
import { useActivitiesByProject } from '../../lib/hooks/useActivities';

const getIconForAction = (action: string) => {
  if (action.includes('completed')) return { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-500/10' };
  if (action.includes('commented')) return { icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-500/10' };
  if (action.includes('uploaded')) return { icon: FileText, color: 'text-orange-500', bg: 'bg-orange-500/10' };
  if (action.includes('invited')) return { icon: UserPlus, color: 'text-purple-500', bg: 'bg-purple-500/10' };
  return { icon: Clock, color: 'text-red-500', bg: 'bg-red-500/10' };
};

const ProjectActivity = ({ projectId }: { projectId: string }) => {
  const { data: activities = [] } = useActivitiesByProject(projectId);

  return (
    <Card className="h-full">
      <CardHeader className="py-4">
        <CardTitle className="text-xl">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {activities.map((activity: any) => {
            const { icon: Icon, color, bg } = getIconForAction(activity.action);
            return (
              <div key={activity._id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className={`flex items-center justify-center w-10 h-10 rounded-none border-2 border-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)] z-10 ${bg}`}>
                  <Icon className={`w-4 h-4 ${color}`} />
                </div>
                
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-3 rounded-none border-2 border-border bg-card shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)]">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      {activity.user ? (
                        <Avatar className="w-5 h-5 rounded-none border border-border">
                          <AvatarImage src={activity.user.avatar} />
                          <AvatarFallback className="rounded-none text-[10px]">{activity.user.name ? activity.user.name.charAt(0) : 'U'}</AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-5 h-5 bg-primary rounded-none border border-border flex items-center justify-center">
                          <span className="text-[10px] text-primary-foreground font-bold">SYS</span>
                        </div>
                      )}
                      <span className="font-bold text-xs">{activity.user?.name || 'System'}</span>
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground">
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-snug">
                    {activity.action} <span className="font-semibold text-foreground">{activity.target}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        {(!activities || activities.length === 0) && (
          <p className="text-sm text-muted-foreground">No recent activity.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default ProjectActivity;
