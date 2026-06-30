import React from 'react';
import { cn } from '../../lib/utils';
import { motion } from 'framer-motion';

const tabs = [
  'Overview',
  'Tasks',
  'Gantt',
  'Milestones',
  'Sprints',
  'Workload',
  'Files',
  'Team',
  'Activity',
  'Settings'
];

interface ProjectTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const ProjectTabs = ({ activeTab, setActiveTab }: ProjectTabsProps) => {
  return (
    <div className="w-full mb-8 overflow-x-auto pb-2 scrollbar-hide">
      <div className="flex items-center gap-2 border-b-2 border-border/50">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "relative px-4 py-3 text-sm font-semibold uppercase tracking-wider transition-colors whitespace-nowrap",
              activeTab === tab 
                ? "text-primary" 
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
            {activeTab === tab && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-[-2px] left-0 right-0 h-1 bg-primary"
                initial={false}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProjectTabs;
