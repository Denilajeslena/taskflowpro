import React, { useEffect } from 'react';
import { Menu, Search, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUIStore } from '../../store/useUIStore';
import { useAuthStore } from '../../store/useAuthStore';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';

const Topbar = () => {
  const { toggleSidebar, theme, setTheme } = useUIStore();
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="h-16 bg-background border-b-2 border-border flex items-center justify-between px-4 sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        <Button variant="ghost" size="icon" onClick={toggleSidebar} className="shrink-0 md:hidden" aria-label="Toggle Navigation Menu">
          <Menu size={24} strokeWidth={2.5} aria-hidden="true" />
        </Button>
        <div className="hidden md:flex items-center gap-2">
           <span className="font-display font-black text-xl tracking-tighter uppercase">Task<span className="text-primary">Flow</span></span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
          {theme === 'dark' ? <Sun size={20} strokeWidth={2.5} aria-hidden="true" /> : <Moon size={20} strokeWidth={2.5} aria-hidden="true" />}
        </Button>
        {/* Global Search Button */}
        <button
          onClick={() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }))}
          className="flex items-center gap-2 px-4 py-2 bg-secondary rounded-none border-2 border-transparent hover:border-border transition-all"
        >
          <Search className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground font-bold tracking-wider hidden md:block">
            SEARCH (CTRL+K)
          </span>
        </button>

        {/* Notifications */}
        <NotificationDropdown />
        <div className="border-l-2 border-border h-8 mx-2" />
        <Avatar onClick={() => navigate('/profile')} className="cursor-pointer">
          <AvatarImage src={user?.avatar} />
          <AvatarFallback className="bg-primary/20 text-primary font-bold">{user?.name ? user.name.slice(0, 2).toUpperCase() : 'U'}</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
};

export default Topbar;
