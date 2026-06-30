import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Briefcase, 
  FolderKanban, 
  Calendar as CalendarIcon, 
  GanttChartSquare, 
  BarChart3, 
  FileText, 
  Bell, 
  Settings 
} from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useWorkspaces } from '../../lib/hooks/useWorkspaces';
import { cn } from '../../lib/utils';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Workspaces', path: '/workspaces', icon: Briefcase },
  { name: 'Projects', path: '/projects', icon: FolderKanban },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Reports', path: '/reports', icon: FileText },
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Settings', path: '/settings', icon: Settings },
];

const Sidebar = () => {
  const { isSidebarCollapsed, toggleSidebar, selectedWorkspaceId, setSelectedWorkspaceId } = useUIStore();
  const { data: workspaces } = useWorkspaces();

  const activeWorkspace = workspaces?.find((ws: any) => ws._id === selectedWorkspaceId) || workspaces?.[0];

  React.useEffect(() => {
    if (workspaces && workspaces.length > 0 && !selectedWorkspaceId) {
      setSelectedWorkspaceId(workspaces[0]._id);
    }
  }, [workspaces, selectedWorkspaceId, setSelectedWorkspaceId]);

  return (
    <>
      {/* Mobile overlay */}
      {!isSidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <motion.aside
        initial={false}
        animate={{ 
          width: isSidebarCollapsed ? 80 : 250,
          x: typeof window !== 'undefined' && window.innerWidth < 768 && isSidebarCollapsed ? -250 : 0
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed md:relative h-screen bg-card border-r-2 border-border flex flex-col z-50"
      >
        <div className="h-16 flex items-center justify-center border-b-2 border-border relative">
          {isSidebarCollapsed ? (
            <span className="font-display text-2xl font-black text-primary tracking-tighter">TF</span>
          ) : (
            <span className="font-display text-2xl font-black tracking-tighter uppercase">Task<span className="text-primary">Flow</span> Pro</span>
          )}
        </div>

        {/* Workspace Switcher */}
        {workspaces && workspaces.length > 0 && (
          <div className="border-b-2 border-border py-3 px-3">
            {isSidebarCollapsed ? (
              <div 
                className="w-10 h-10 mx-auto border-2 border-primary flex items-center justify-center font-bold text-sm bg-primary/10 text-primary cursor-pointer"
                title={`Workspace: ${activeWorkspace?.name}`}
                onClick={() => {
                  // Cycle workspaces when collapsed
                  const index = workspaces.findIndex((ws: any) => ws._id === activeWorkspace?._id);
                  const nextIndex = (index + 1) % workspaces.length;
                  setSelectedWorkspaceId(workspaces[nextIndex]._id);
                }}
              >
                {activeWorkspace?.name ? activeWorkspace.name.charAt(0).toUpperCase() : 'W'}
              </div>
            ) : (
              <div>
                <label className="block text-[9px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Active Workspace</label>
                <select
                  value={selectedWorkspaceId || activeWorkspace?._id || ''}
                  onChange={(e) => setSelectedWorkspaceId(e.target.value)}
                  className="w-full bg-background border-2 border-border text-[11px] uppercase tracking-wider font-bold p-1.5 focus:outline-none focus:border-primary text-foreground"
                >
                  {workspaces.map((ws: any) => (
                    <option key={ws._id} value={ws._id}>
                      {ws.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

      <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-3 font-semibold uppercase tracking-wider text-sm transition-colors border-2 border-transparent focus-visible:ring-2 focus-visible:ring-primary focus:outline-none",
                isActive
                  ? "bg-primary text-primary-foreground shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.1)] border-border"
                  : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
              )
            }
            title={isSidebarCollapsed ? item.name : undefined}
            aria-label={item.name}
          >
            <item.icon size={20} className="shrink-0" strokeWidth={2.5} aria-hidden="true" />
            {!isSidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="truncate"
              >
                {item.name}
              </motion.span>
            )}
          </NavLink>
        ))}
      </nav>
    </motion.aside>
    </>
  );
};

export default Sidebar;
