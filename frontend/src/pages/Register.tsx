import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { acceptInvitation } from '../services/invitationApi';
import toast from 'react-hot-toast';

const Register = () => {
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState((location.state as any)?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ name, email, password });
      
      // Check for pending invitation
      const pendingToken = sessionStorage.getItem('pending_invitation_token');
      if (pendingToken) {
        try {
          const res = await acceptInvitation(pendingToken);
          sessionStorage.removeItem('pending_invitation_token');
          toast.success('Account created and invitation accepted!');
          navigate(`/projects/${res.projectId}`);
          return;
        } catch (invErr) {
          console.error(invErr);
          toast.error('Account created, but failed to accept invitation automatically.');
        }
      }
      
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to register');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md bg-card border-2 border-border p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] dark:shadow-[8px_8px_0px_0px_rgba(255,255,255,0.1)]">
        <h1 className="text-3xl font-display uppercase tracking-wider mb-2">Create Account</h1>
        <p className="text-muted-foreground mb-6 font-semibold">Join TaskFlow Pro today.</p>
        
        {error && <div className="mb-4 p-3 bg-red-500/10 border border-red-500 text-red-500 text-sm font-bold">{error}</div>}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">Full Name</label>
            <Input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              required 
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">Email</label>
            <Input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              disabled={!!(location.state as any)?.email}
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1">Password</label>
            <Input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          <Button type="submit" className="w-full mt-6 h-12 uppercase tracking-wider font-bold" disabled={isLoading}>
            {isLoading ? 'Signing Up...' : 'Sign Up'}
          </Button>
        </form>
        
        <div className="mt-6 text-center text-sm font-bold text-muted-foreground">
          Already have an account? <Link to="/login" className="text-primary hover:underline">Log in</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
