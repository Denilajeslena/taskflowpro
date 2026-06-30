import React from 'react';
import { Button } from '../ui/Button';
import { Plus, CheckSquare } from 'lucide-react';
import { motion } from 'framer-motion';

interface HeroSectionProps {
  onCreateProject: () => void;
  onCreateTask: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onCreateProject, onCreateTask }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const currentDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date());

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-card border-2 border-border p-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)] mb-8"
    >
      <div>
        <p className="text-muted-foreground font-semibold tracking-widest uppercase text-xs mb-2">{currentDate}</p>
        <h1 className="text-5xl md:text-6xl font-display uppercase tracking-tighter leading-none mb-4">
          {getGreeting()}, <span className="text-primary">Denila</span> 👋
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl font-medium">
          You have 4 tasks due today and 2 high-priority projects requiring your attention. Let's make it a productive day.
        </p>
      </div>
      <div className="flex gap-4 shrink-0">
        <Button variant="outline" size="lg" className="gap-2" onClick={onCreateTask}>
          <CheckSquare size={18} />
          Create Task
        </Button>
        <Button size="lg" className="gap-2" onClick={onCreateProject}>
          <Plus size={18} />
          Create Project
        </Button>
      </div>
    </motion.div>
  );
};

export default HeroSection;
