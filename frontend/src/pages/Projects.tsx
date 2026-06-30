import { useState } from 'react';
import { useProjects } from '../lib/hooks/useProjects';
import { useWorkspaces } from '../lib/hooks/useWorkspaces';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/Avatar';
import { Progress } from '../components/ui/Progress';
import { Grid, List, Search, SlidersHorizontal, Plus, Calendar, Flag, GitBranch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProjectFormModal from '../components/project/ProjectFormModal';

const Projects = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Filter States
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [workspace, setWorkspace] = useState('');
  const [sortBy, setSortBy] = useState('updated'); // updated, name, deadline, progress

  const [isFormOpen, setIsFormOpen] = useState(false);

  const { data: workspaces } = useWorkspaces();
  const { data: rawProjects, isLoading } = useProjects();

  // Apply filters and sorting on client side
  const filteredProjects = rawProjects
    ?.filter((p: any) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
        (p.description && p.description.toLowerCase().includes(search.toLowerCase()));
      const matchStatus = status ? p.status === status : true;
      const matchPriority = priority ? p.priority === priority : true;
      const matchWorkspace = workspace ? (p.workspace?._id || p.workspace) === workspace : true;
      return matchSearch && matchStatus && matchPriority && matchWorkspace;
    })
    .sort((a: any, b: any) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'progress') return (b.progress || 0) - (a.progress || 0);
      if (sortBy === 'deadline') {
        if (!a.endDate) return 1;
        if (!b.endDate) return -1;
        return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
      }
      // default: updated
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  if (isLoading) {
    return <div className="p-10 text-center font-bold text-xl">Loading projects...</div>;
  }

  return (
    <div className="max-w-[1600px] mx-auto w-full pb-10 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-display uppercase tracking-widest leading-none mb-2">Projects</h1>
          <p className="text-muted-foreground font-semibold uppercase tracking-widest text-xs">Overlook and manage work campaigns</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="gap-2">
          <Plus size={18} /> Create Project
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="bg-card border-2 border-border p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-4 flex-1">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="pl-9 h-10 border-2"
            />
          </div>

          <select
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            className="bg-background border-2 border-border p-2 text-xs uppercase tracking-wider font-bold h-10 focus:outline-none text-foreground"
          >
            <option value="">All Workspaces</option>
            {workspaces?.map((ws: any) => (
              <option key={ws._id} value={ws._id}>
                {ws.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bg-background border-2 border-border p-2 text-xs uppercase tracking-wider font-bold h-10 focus:outline-none text-foreground"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
            <option value="Archived">Archived</option>
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="bg-background border-2 border-border p-2 text-xs uppercase tracking-wider font-bold h-10 focus:outline-none text-foreground"
          >
            <option value="">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div className="flex items-center gap-4 border-t-2 border-border md:border-t-0 pt-4 md:pt-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground uppercase">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-background border border-border p-1.5 text-xs font-bold focus:outline-none text-foreground"
            >
              <option value="updated">Recently Updated</option>
              <option value="name">Name</option>
              <option value="deadline">Deadline</option>
              <option value="progress">Progress</option>
            </select>
          </div>

          <div className="flex border-2 border-border">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Projects Display */}
      {!filteredProjects || filteredProjects.length === 0 ? (
        <div className="text-center py-20 bg-card border-2 border-border border-dashed shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <SlidersHorizontal size={48} className="mx-auto text-primary mb-4" />
          <h3 className="text-2xl font-bold uppercase tracking-wider mb-2">No Projects Match Your Search</h3>
          <p className="text-muted-foreground mb-6">Modify your filter settings or create a new project to get started.</p>
          <Button onClick={() => setIsFormOpen(true)}>Create Project</Button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProjects.map((p: any) => {
            const startDate = p.startDate ? new Date(p.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A';
            const endDate = p.endDate ? new Date(p.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A';
            return (
              <Card
                key={p._id}
                onClick={() => navigate(`/projects/${p._id}`)}
                className="bg-card border-2 border-border shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-all cursor-pointer flex flex-col h-full"
              >
                <CardContent className="p-6 space-y-4 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex justify-between items-start mb-3 gap-2">
                      <h3 className="text-xl font-bold uppercase tracking-wide leading-tight line-clamp-1">{p.name}</h3>
                      <Badge variant={p.status === 'Active' ? 'default' : 'outline'} className={p.status === 'Active' ? 'bg-green-600 text-white' : ''}>
                        {p.status}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-sm line-clamp-2 h-10 mb-4">{p.description || 'No description provided.'}</p>
                    
                    <div className="space-y-1 mb-4">
                      <div className="flex justify-between text-xs font-bold text-muted-foreground">
                        <span>PROGRESS</span>
                        <span>{p.progress || 0}%</span>
                      </div>
                      <Progress value={p.progress || 0} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-semibold py-2 border-t border-b border-border/50">
                      <div>
                        <div className="text-muted-foreground">WORKSPACE</div>
                        <div className="font-bold truncate text-primary">{p.workspace?.name || 'Main Workspace'}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">PRIORITY</div>
                        <div className={`font-bold ${p.priority === 'High' ? 'text-red-500' : 'text-foreground'}`}>{p.priority}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar size={14} />
                      <span>{startDate} - {endDate}</span>
                    </div>

                    <div className="flex -space-x-2">
                      {p.members?.slice(0, 3).map((member: any) => (
                        <Avatar key={member._id} className="w-7 h-7 border-2 border-card">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback>{member.name ? member.name.charAt(0) : 'U'}</AvatarFallback>
                        </Avatar>
                      ))}
                      {p.members?.length > 3 && (
                        <div className="w-7 h-7 rounded-full border-2 border-card bg-secondary flex items-center justify-center text-[10px] font-bold">
                          +{p.members.length - 3}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="bg-card border-2 border-border shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] divide-y divide-border overflow-hidden">
          {filteredProjects.map((p: any) => {
            const endDate = p.endDate ? new Date(p.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
            return (
              <div
                key={p._id}
                onClick={() => navigate(`/projects/${p._id}`)}
                className="p-4 hover:bg-secondary/40 transition-colors cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold uppercase tracking-wider truncate">{p.name}</h3>
                    <Badge variant={p.status === 'Active' ? 'default' : 'outline'} className={p.status === 'Active' ? 'bg-green-600 text-white' : ''}>
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{p.description || 'No description.'}</p>
                </div>

                <div className="flex flex-wrap items-center gap-6 md:gap-12 text-sm font-semibold">
                  <div className="w-32">
                    <div className="flex justify-between text-xs font-bold text-muted-foreground mb-1">
                      <span>PROGRESS</span>
                      <span>{p.progress || 0}%</span>
                    </div>
                    <Progress value={p.progress || 0} className="h-1.5" />
                  </div>
                  
                  <div>
                    <div className="text-xs text-muted-foreground">WORKSPACE</div>
                    <div className="truncate w-24 text-primary">{p.workspace?.name || 'Main'}</div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground">PRIORITY</div>
                    <div className={p.priority === 'High' ? 'text-red-500' : 'text-foreground'}>{p.priority}</div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Calendar size={14} />
                    <span>Due: {endDate}</span>
                  </div>

                  <div className="flex -space-x-2">
                    {p.members?.slice(0, 3).map((member: any) => (
                      <Avatar key={member._id} className="w-6 h-6 border">
                        <AvatarImage src={member.avatar} />
                        <AvatarFallback>{member.name ? member.name.charAt(0) : 'U'}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isFormOpen && (
        <ProjectFormModal onClose={() => setIsFormOpen(false)} />
      )}
    </div>
  );
};

export default Projects;
