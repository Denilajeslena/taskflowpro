import React from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/Avatar';
import { Input } from '../components/ui/Input';

const UserProfile = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-4xl font-display uppercase tracking-wider mb-8">User Profile</h1>

      <div className="bg-card border-2 border-border p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)]">
        <div className="flex items-center gap-6">
          <Avatar className="w-24 h-24 border-4 border-background">
            <AvatarImage src={user?.avatar} />
            <AvatarFallback className="text-2xl">{user?.name ? user.name.charAt(0) : 'U'}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-2xl font-bold">{user?.name}</h2>
            <p className="text-muted-foreground">{user?.email}</p>
            <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
              {user?.role || 'Team Member'}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
          <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Account Settings</h3>
          <form className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Full Name</label>
              <Input defaultValue={user?.name} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Email</label>
              <Input defaultValue={user?.email} disabled />
            </div>
            <Button className="w-full">Save Changes</Button>
          </form>
        </div>

        <div className="bg-card border-2 border-border p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.1)]">
          <h3 className="text-lg font-bold uppercase tracking-wider mb-4">Security</h3>
          <form className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">Current Password</label>
              <Input type="password" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider mb-1">New Password</label>
              <Input type="password" />
            </div>
            <Button className="w-full">Update Password</Button>
          </form>
          
          <div className="mt-8 pt-4 border-t-2 border-border/50">
            <Button variant="outline" className="w-full text-red-500 border-red-500 hover:bg-red-500 hover:text-white" onClick={logout}>
              Log Out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
