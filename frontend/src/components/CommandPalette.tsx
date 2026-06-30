import React, { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import { Search, Folder, CheckSquare, User, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CommandPalette = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleSelect = (route: string) => {
    setOpen(false);
    navigate(route);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh] bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="w-full max-w-2xl bg-card border-2 border-border shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] dark:shadow-[12px_12px_0px_0px_rgba(255,255,255,0.1)] overflow-hidden"
          >
            <Command
              className="w-full"
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(false);
              }}
            >
              <div className="flex items-center border-b-2 border-border px-4 py-3">
                <Search className="w-5 h-5 text-muted-foreground mr-3" />
                <Command.Input
                  autoFocus
                  placeholder="Search projects, tasks, or settings..."
                  className="flex-1 bg-transparent border-none outline-none text-lg font-semibold placeholder:text-muted-foreground"
                />
              </div>

              <Command.List className="max-h-[60vh] overflow-y-auto p-2 scrollbar-hide">
                <Command.Empty className="py-6 text-center text-sm font-semibold text-muted-foreground">
                  No results found.
                </Command.Empty>

                <Command.Group heading="Navigation" className="px-2 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <Command.Item
                    onSelect={() => handleSelect('/')}
                    className="flex items-center px-4 py-3 mt-1 text-sm font-semibold cursor-pointer rounded-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors"
                  >
                    <Folder className="w-4 h-4 mr-3" /> Dashboard
                  </Command.Item>
                  <Command.Item
                    onSelect={() => handleSelect('/projects')}
                    className="flex items-center px-4 py-3 mt-1 text-sm font-semibold cursor-pointer rounded-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors"
                  >
                    <Folder className="w-4 h-4 mr-3" /> All Projects
                  </Command.Item>
                  <Command.Item
                    onSelect={() => handleSelect('/tasks')}
                    className="flex items-center px-4 py-3 mt-1 text-sm font-semibold cursor-pointer rounded-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors"
                  >
                    <CheckSquare className="w-4 h-4 mr-3" /> My Tasks
                  </Command.Item>
                </Command.Group>

                <Command.Group heading="Settings" className="px-2 py-2 mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground border-t-2 border-border/50">
                  <Command.Item
                    onSelect={() => handleSelect('/profile')}
                    className="flex items-center px-4 py-3 mt-1 text-sm font-semibold cursor-pointer rounded-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors"
                  >
                    <User className="w-4 h-4 mr-3" /> Profile
                  </Command.Item>
                  <Command.Item
                    onSelect={() => handleSelect('/settings')}
                    className="flex items-center px-4 py-3 mt-1 text-sm font-semibold cursor-pointer rounded-none aria-selected:bg-primary/10 aria-selected:text-primary transition-colors"
                  >
                    <Settings className="w-4 h-4 mr-3" /> Workspace Settings
                  </Command.Item>
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
