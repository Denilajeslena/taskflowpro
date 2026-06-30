import React, { useState } from 'react';
import HeroSection from '../components/dashboard/HeroSection';
import KPICards from '../components/dashboard/KPICards';
import AnalyticsCharts from '../components/dashboard/AnalyticsCharts';
import ActiveProjects from '../components/dashboard/ActiveProjects';
import ActivityFeed from '../components/dashboard/ActivityFeed';
import UpcomingDeadlines from '../components/dashboard/UpcomingDeadlines';
import TeamWorkload from '../components/dashboard/TeamWorkload';
import QuickActions from '../components/dashboard/QuickActions';
import ProjectFormModal from '../components/project/ProjectFormModal';
import TaskFormModal from '../components/project/TaskFormModal';
import GlobalFileUploadModal from '../components/project/GlobalFileUploadModal';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);

  return (
    <div className="max-w-[1600px] mx-auto w-full pb-10">
      <HeroSection 
        onCreateProject={() => setIsProjectModalOpen(true)} 
        onCreateTask={() => setIsTaskModalOpen(true)} 
      />
      <KPICards />
      <AnalyticsCharts />
      <ActiveProjects />
      
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="xl:col-span-1"
        >
          <UpcomingDeadlines />
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-1"
        >
          <TeamWorkload />
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="xl:col-span-1"
        >
          <ActivityFeed />
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="xl:col-span-1"
        >
          <QuickActions 
            onCreateProject={() => setIsProjectModalOpen(true)} 
            onCreateTask={() => setIsTaskModalOpen(true)} 
            onUploadFile={() => setIsFileModalOpen(true)}
          />
        </motion.div>
      </div>

      {isProjectModalOpen && (
        <ProjectFormModal onClose={() => setIsProjectModalOpen(false)} />
      )}
      {isTaskModalOpen && (
        <TaskFormModal onClose={() => setIsTaskModalOpen(false)} />
      )}
      {isFileModalOpen && (
        <GlobalFileUploadModal onClose={() => setIsFileModalOpen(false)} />
      )}
    </div>
  );
};

export default Dashboard;
