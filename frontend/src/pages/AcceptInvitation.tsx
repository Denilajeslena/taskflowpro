import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getInvitation, acceptInvitation } from '../services/invitationApi';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/Avatar';
import { Loader2, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const AcceptInvitation = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user, checkAuth } = useAuthStore((state: any) => ({
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    checkAuth: state.checkAuth,
  }));
  
  const [isAccepting, setIsAccepting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const { data: invitation, isLoading, error } = useQuery({
    queryKey: ['invitation', token],
    queryFn: () => getInvitation(token as string),
    enabled: !!token && !success,
    retry: false
  });

  const handleAccept = async () => {
    if (!token) return;
    
    if (!isAuthenticated) {
      // Store token in session storage or URL state and redirect to register
      sessionStorage.setItem('pending_invitation_token', token);
      navigate('/register', { state: { email: invitation?.email } });
      return;
    }

    // Authenticated user accepting
    setIsAccepting(true);
    try {
      const res = await acceptInvitation(token);
      toast.success('Invitation accepted!');
      setSuccess(true);
      setProjectId(res.projectId);
      
      // Auto redirect after a short delay
      setTimeout(() => {
        navigate(`/projects/${res.projectId}`);
      }, 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to accept invitation');
    } finally {
      setIsAccepting(false);
    }
  };

  useEffect(() => {
    // If the user lands here, is authenticated, and the email matches, we can auto-accept or just let them click
    // The requirement says "If the user already has an account... Automatically join". 
    // Since we want them to see the success animation, we can trigger the accept automatically.
    if (isAuthenticated && invitation && user && user.email === invitation.email && !isAccepting && !success) {
      handleAccept();
    }
  }, [isAuthenticated, invitation, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-red-500">Invalid Invitation</CardTitle>
            <CardDescription>
              {(error as any)?.response?.data?.message || 'This invitation link is invalid or has expired.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => navigate('/')}>
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-2">Welcome to {invitation.workspace.name}!</h2>
          <p className="text-muted-foreground mb-6">You've successfully joined the project.</p>
          <Button onClick={() => navigate(`/projects/${projectId}`)}>
            Go to Project Dashboard
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <CardTitle>You've been invited!</CardTitle>
          <CardDescription>
            Join {invitation.workspace.name} to collaborate on {invitation.project.name}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4 bg-secondary/50 p-4 rounded-lg">
            <Avatar className="h-12 w-12 border-2 border-primary">
              <AvatarImage src={invitation.invitedBy.avatar} />
              <AvatarFallback>{invitation.invitedBy.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{invitation.invitedBy.name}</p>
              <p className="text-sm text-muted-foreground">invited you as a {invitation.role}</p>
            </div>
          </div>

          <div className="space-y-2">
            {!isAuthenticated && (
              <p className="text-sm text-center text-muted-foreground mb-4">
                You'll need to create an account to join.
              </p>
            )}
            <Button 
              className="w-full" 
              size="lg" 
              onClick={handleAccept} 
              disabled={isAccepting}
            >
              {isAccepting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Accepting...
                </>
              ) : isAuthenticated ? 'Join Project' : 'Create Account to Join'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AcceptInvitation;
