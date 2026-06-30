import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Progress } from '../ui/Progress';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/Avatar';
import { MoreHorizontal, Calendar, FolderOpen } from 'lucide-react';
import { Button } from '../ui/Button';
import { useProjects } from '../../lib/hooks/useProjects';
import { useNavigate } from 'react-router-dom';

const ActiveProjects = () => {
  const navigate = useNavigate();
  const { data: projects, isLoading } = useProjects();

  if (isLoading) {
    return <div className="text-center py-4 font-bold">Loading active projects...</div>;
  }

  // Get active (non-completed, non-archived) projects
  const activeProjects = projects?.filter((p: any) => p.status === 'Active' || p.status === 'On Hold') || [];

  return (
    <div className="mb-8">
      <div className="flex items-end justify-between mb-6">
        <h2 className="text-3xl font-display uppercase tracking-tight">Active Projects</h2>
        <Button variant="outline" size="sm" onClick={() => navigate('/projects')}>View All</Button>
      </div>

      {activeProjects.length === 0 ? (
        <div className="text-center py-10 bg-card border-2 border-border border-dashed">
          <FolderOpen className="mx-auto text-primary mb-2" size={32} />
          <p className="text-sm text-muted-foreground font-bold">No active projects found.</p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate('/projects')}>
            Go to Projects
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {activeProjects.slice(0, 3).map((project: any) => {
            const dateStr = project.endDate ? new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
            return (
              <Card key={project._id} className="flex flex-col h-full hover:border-primary transition-colors cursor-pointer" onClick={() => navigate(`/projects/${project._id}`)}>
                <CardContent className="p-6 flex flex-col h-full justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <Badge variant={project.status === 'Active' ? 'default' : 'outline'} className={project.status === 'Active' ? 'bg-green-600 text-white' : ''}>
                        {project.status}
                      </Badge>
                    </div>
                    
                    <h3 className="text-xl font-bold uppercase tracking-wide mb-2 line-clamp-1">{project.name}</h3>
                    <p className="text-sm text-muted-foreground font-medium mb-6 line-clamp-2">{project.description || 'No description provided.'}</p>
                  </div>
                  
                  <div className="mt-auto">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1">
                        <Calendar size={14} /> Due: {dateStr}
                      </span>
                      <span className="font-display text-lg leading-none">{project.progress || 0}%</span>
                    </div>
                    <Progress value={project.progress || 0} className="mb-6" />
                    
                    <div className="flex items-center justify-between border-t-2 border-border pt-4">
                      <div className="flex -space-x-2">
                        {project.members?.slice(0, 3).map((member: any) => (
                          <Avatar key={member._id} className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={member.avatar} />
                            <AvatarFallback>{member.name ? member.name.charAt(0) : 'U'}</AvatarFallback>
                          </Avatar>
                        ))}
                        {project.members?.length > 3 && (
                          <div className="h-8 w-8 rounded-none border-2 border-background bg-muted flex items-center justify-center text-xs font-bold z-10">
                            +{project.members.length - 3}
                          </div>
                        )}
                      </div>
                      <Button size="sm" variant="secondary" className="h-8 px-3 text-xs" onClick={(e) => { e.stopPropagation(); navigate(`/projects/${project._id}`); }}>
                        Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActiveProjects;
