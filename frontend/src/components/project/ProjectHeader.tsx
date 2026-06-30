import { useState } from 'react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Edit2, Plus, UserPlus, Share2, Calendar, Flag, User as UserIcon, GitBranch } from 'lucide-react';
import TaskFormModal from './TaskFormModal';
import ProjectFormModal from './ProjectFormModal';

const ProjectHeader = ({ project }: { project: any }) => {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  if (!project) return null;

  const startDate = project.startDate ? new Date(project.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A';
  const endDate = project.endDate ? new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A';

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b-2 border-border mb-8">
      <div className="flex-1 space-y-4">
        <div className="flex items-center gap-4 flex-wrap">
          <h1 className="text-4xl md:text-5xl font-display uppercase tracking-wider">{project.name}</h1>
          <Badge variant="default" className={project.status === 'Active' ? 'bg-green-600 text-white' : ''}>
            {project.status}
          </Badge>
          <Badge variant="outline" className={project.priority === 'High' ? 'border-red-500 text-red-500' : 'border-primary text-primary'}>
            {project.priority} Priority
          </Badge>
        </div>
        <p className="text-muted-foreground max-w-3xl text-lg">
          {project.description}
        </p>
        
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-muted-foreground" />
            <span className="font-semibold">Owner:</span>
            <span>{project.owner?.name || 'Unassigned'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="font-semibold">Timeline:</span>
            <span>{startDate} - {endDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-muted-foreground" />
            <span className="font-semibold">Progress:</span>
            <span className="text-primary font-bold">{project.progress || 0}%</span>
          </div>
          {project.gitRepository?.url && (
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-muted-foreground" />
              <span className="font-semibold">Git:</span>
              <a href={project.gitRepository.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-bold">
                {project.gitRepository.name || 'Repo'} ({project.gitRepository.defaultBranch || 'main'})
              </a>
            </div>
          )}
          <div className="flex items-center -space-x-3 ml-2">
            {project.members && project.members.slice(0, 3).map((member: any) => (
              <Avatar key={member._id} className="w-8 h-8 border-2 border-background">
                <AvatarImage src={member.avatar} />
                <AvatarFallback>{member.name ? member.name.charAt(0) : 'U'}</AvatarFallback>
              </Avatar>
            ))}
            {project.members && project.members.length > 3 && (
              <div className="w-8 h-8 rounded-full border-2 border-background bg-secondary flex items-center justify-center text-xs font-bold">
                +{project.members.length - 3}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsEditModalOpen(true)}>
          <Edit2 className="w-4 h-4" /> Edit
        </Button>
        <Button variant="outline" size="sm" className="gap-2">
          <UserPlus className="w-4 h-4" /> Invite
        </Button>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="w-4 h-4" /> Share
        </Button>
        <Button size="sm" className="gap-2" onClick={() => setIsTaskModalOpen(true)}>
          <Plus className="w-4 h-4" /> Add Task
        </Button>
      </div>

      {isTaskModalOpen && (
        <TaskFormModal projectId={project._id} onClose={() => setIsTaskModalOpen(false)} />
      )}
      {isEditModalOpen && (
        <ProjectFormModal project={project} onClose={() => setIsEditModalOpen(false)} />
      )}
    </div>
  );
};

export default ProjectHeader;
