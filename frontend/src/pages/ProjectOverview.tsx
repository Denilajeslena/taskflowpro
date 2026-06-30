import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProjects, useProject, useUpdateProject, useDeleteProject } from '../lib/hooks/useProjects';
import toast from 'react-hot-toast';
import { Edit2 } from 'lucide-react';
import ProjectHeader from '../components/project/ProjectHeader';
import ProjectTabs from '../components/project/ProjectTabs';
import ProjectKPICards from '../components/project/ProjectKPICards';
import ProjectProgressSection from '../components/project/ProjectProgressSection';
import ProjectTeam from '../components/project/ProjectTeam';
import ProjectActivity from '../components/project/ProjectActivity';
import UpcomingMilestones from '../components/project/UpcomingMilestones';
import ProjectFiles from '../components/project/ProjectFiles';
import DevelopmentPanel from '../components/project/DevelopmentPanel';
import KanbanBoard from '../components/kanban/KanbanBoard';
import GanttChartView from '../components/project/GanttChartView';
import MilestoneDashboard from '../components/project/MilestoneDashboard';
import SprintBoard from '../components/project/SprintBoard';
import WorkloadPlanning from '../components/project/WorkloadPlanning';
import AnalyticsDashboard from '../components/analytics/AnalyticsDashboard';
import { useSocket } from '../lib/hooks/useSocket';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';
import ProjectFormModal from '../components/project/ProjectFormModal';

const ProjectOverview = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Overview');
  
  // If no ID is provided, fetch all projects and pick the first one
  const { data: allProjects, isLoading: isLoadingAll } = useProjects();
  const projectId = id || (allProjects && allProjects.length > 0 ? allProjects[0]._id : null);
  
  const { data: project, isLoading, error } = useProject(projectId);
  
  useSocket(projectId); // Subscribe to real-time project updates

  if (isLoading || isLoadingAll) {
    return <div className="p-10 flex justify-center text-xl font-bold">Loading project data...</div>;
  }

  if (error || !project) {
    return <div className="p-10 flex justify-center text-xl font-bold text-red-500">Error loading project or no project found.</div>;
  }

  return (
    <div className="max-w-[1600px] mx-auto w-full pb-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <ProjectHeader project={project} />
        <ProjectTabs activeTab={activeTab} setActiveTab={setActiveTab} />
        
        {activeTab === 'Overview' && (
          <>
            <ProjectKPICards project={project} />
            
            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column (Wider) */}
              <div className="lg:col-span-2 space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <ProjectProgressSection project={project} />
                </motion.div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <UpcomingMilestones milestones={project.milestones || []} />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <ProjectTeam members={project.members || []} owner={project.owner} projectId={project._id} workspaceId={project.workspace} />
                  </motion.div>
                </div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <DevelopmentPanel />
                </motion.div>
              </div>
              
              {/* Right Column (Narrower) */}
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <ProjectActivity projectId={project._id} />
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <ProjectFiles projectId={project._id} />
                </motion.div>
              </div>
              
            </div>
          </>
        )}

        {activeTab === 'Tasks' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <KanbanBoard projectId={project._id} />
          </motion.div>
        )}



        {activeTab === 'Gantt' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <GanttChartView projectId={project._id} />
          </motion.div>
        )}

        {activeTab === 'Milestones' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <MilestoneDashboard projectId={project._id} />
          </motion.div>
        )}

        {activeTab === 'Sprints' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <SprintBoard projectId={project._id} />
          </motion.div>
        )}

        {activeTab === 'Workload' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <WorkloadPlanning projectId={project._id} />
          </motion.div>
        )}

        {activeTab === 'Files' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <ProjectFiles projectId={project._id} />
          </motion.div>
        )}

        {activeTab === 'Team' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <ProjectTeam members={project.members || []} owner={project.owner} projectId={project._id} workspaceId={project.workspace} />
          </motion.div>
        )}

        {activeTab === 'Activity' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <ProjectActivity projectId={project._id} />
          </motion.div>
        )}

        {activeTab === 'Settings' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <ProjectSettingsTab project={project} />
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

// Sub-component for Settings Tab
const ProjectSettingsTab = ({ project }: { project: any }) => {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { mutate: updateProject, isPending: archivePending } = useUpdateProject();
  const { mutate: deleteProject, isPending: deletePending } = useDeleteProject();
  const navigate = useNavigate();

  const handleArchiveToggle = () => {
    const newStatus = project.status === 'Archived' ? 'Active' : 'Archived';
    updateProject(
      { id: project._id, data: { status: newStatus } },
      {
        onSuccess: () => {
          toast.success(`Project ${newStatus === 'Archived' ? 'archived' : 'activated'} successfully!`);
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to update project');
        }
      }
    );
  };

  const handleDelete = () => {
    if (!window.confirm('Are you absolutely sure you want to delete this project? This will delete all its tasks, files, and milestones.')) return;
    deleteProject(project._id, {
      onSuccess: () => {
        toast.success('Project deleted successfully');
        navigate('/projects');
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || 'Failed to delete project');
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <h3 className="text-xl font-bold uppercase tracking-wider mb-2">Project Controls</h3>
        <p className="text-muted-foreground text-sm mb-6">Modify project campaign details or status.</p>
        
        <div className="flex flex-wrap gap-4">
          <Button onClick={() => setIsEditOpen(true)} className="gap-2">
            <Edit2 className="w-4 h-4" /> Edit Project Details
          </Button>
          <Button variant="outline" onClick={handleArchiveToggle} disabled={archivePending}>
            {project.status === 'Archived' ? 'Activate Project' : 'Archive Project'}
          </Button>
          <Button variant="outline" className="text-red-500 border-red-500 hover:bg-red-500 hover:text-white" onClick={handleDelete} disabled={deletePending}>
            Delete Project
          </Button>
        </div>
      </div>

      {isEditOpen && (
        <ProjectFormModal project={project} onClose={() => setIsEditOpen(false)} />
      )}
    </div>
  );
};

export default ProjectOverview;
