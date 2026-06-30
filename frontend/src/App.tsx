import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import MainLayout from './layouts/MainLayout';
import PlaceholderPage from './pages/PlaceholderPage';
import { Suspense, lazy } from 'react';
import ProtectedRoute from './components/auth/ProtectedRoute';
import PublicRoute from './components/auth/PublicRoute';
import { useAuthStore } from './store/useAuthStore';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const ProjectOverview = lazy(() => import('./pages/ProjectOverview'));
const Kanban = lazy(() => import('./pages/Kanban'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const UserProfile = lazy(() => import('./pages/UserProfile'));
const WorkspaceSettings = lazy(() => import('./pages/WorkspaceSettings'));
const Workspaces = lazy(() => import('./pages/Workspaces'));
const Projects = lazy(() => import('./pages/Projects'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Reports = lazy(() => import('./pages/Reports'));
const AcceptInvitation = lazy(() => import('./pages/AcceptInvitation'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes before considering data stale
      retry: 1, // only retry once on failure
      refetchOnWindowFocus: false, // minimize unnecessary fetches
    },
  },
});

function App() {
  const checkAuth = useAuthStore((state: any) => state.checkAuth);
  const logout = useAuthStore((state: any) => state.logout);

  React.useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  React.useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, [logout]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-background font-sans text-foreground selection:bg-primary selection:text-primary-foreground">
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-bold text-xl">Loading TaskFlow...</div>}>
            <Routes>
              <Route element={<PublicRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>
              
              <Route path="/invite/:token" element={<AcceptInvitation />} />
              
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<MainLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="projects/:id" element={<ProjectOverview />} />
                  <Route path="project/:id" element={<ProjectOverview />} />
                  <Route path="project" element={<ProjectOverview />} />
                  <Route path="workspaces" element={<Workspaces />} />
                  <Route path="projects" element={<Projects />} />
                  <Route path="tasks" element={<PlaceholderPage title="My Tasks" />} />
                  <Route path="kanban" element={<Kanban />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="reports" element={<Reports />} />
                  <Route path="notifications" element={<PlaceholderPage title="Notifications" />} />
                  <Route path="profile" element={<UserProfile />} />
                  <Route path="settings" element={<WorkspaceSettings />} />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </div>
      </Router>
      <Toaster position="bottom-right" toastOptions={{ style: { background: '#0f172a', color: '#fff', border: '1px solid #1e293b' } }} />
    </QueryClientProvider>
  );
}
export default App;
