import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/Avatar';
import { Progress } from '../ui/Progress';
import { useWorkspaces } from '../../lib/hooks/useWorkspaces';
import { useUIStore } from '../../store/useUIStore';
import { useWorkspaceTeamAnalytics } from '../../lib/hooks/useAnalytics';

const TeamWorkload = () => {
  const { data: workspaces, isLoading: workspacesLoading } = useWorkspaces();
  const selectedWorkspaceId = useUIStore(state => state.selectedWorkspaceId);
  const workspaceId = selectedWorkspaceId || (workspaces && workspaces.length > 0 ? workspaces[0]._id : null);

  const { data: teamWorkload, isLoading } = useWorkspaceTeamAnalytics(workspaceId);

  if (workspacesLoading || isLoading) {
    return <Card className="h-full"><CardContent className="p-8 text-center text-muted-foreground animate-pulse">Loading Team Workload...</CardContent></Card>;
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Global Team Workload</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 mt-4">
        {teamWorkload && teamWorkload.length > 0 ? teamWorkload.map((member: any) => {
          const capacityPercentage = Math.min((member.estimatedHours / 40) * 100, 100);
          return (
            <div key={member._id} className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-12 w-12 border-2 border-border">
                  <AvatarImage src={member.avatar} />
                  <AvatarFallback className="bg-primary/20 text-primary font-bold">{member.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background ${member.isOverloaded ? 'bg-destructive' : 'bg-emerald-500'}`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-end mb-1">
                  <div>
                    <h4 className="font-bold text-sm truncate">{member.name}</h4>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold">
                      {member.productivityScore > 80 ? 'Highly Productive' : 'Active'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-display text-lg leading-none">{member.totalTasks}</span>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Tasks</p>
                  </div>
                </div>
                <Progress 
                  value={capacityPercentage} 
                  className="h-2 bg-muted" 
                  indicatorClassName={member.isOverloaded ? 'bg-destructive' : 'bg-primary'}
                />
              </div>
            </div>
          );
        }) : (
           <div className="text-muted-foreground text-center py-4 font-bold">No active assignments found.</div>
        )}
      </CardContent>
    </Card>
  );
};

export default TeamWorkload;
