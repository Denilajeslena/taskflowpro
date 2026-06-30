import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Plus, UserPlus, FileUp, FileBarChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

interface QuickActionsProps {
  onCreateProject: () => void;
  onCreateTask: () => void;
  onUploadFile?: () => void;
}

const QuickActions: React.FC<QuickActionsProps> = ({ onCreateProject, onCreateTask, onUploadFile }) => {
  const navigate = useNavigate();

  return (
    <Card className="h-full bg-primary text-primary-foreground border-primary-foreground/20">
      <CardHeader className="border-primary-foreground/20">
        <CardTitle className="text-primary-foreground">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 mt-4">
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary"
          onClick={onCreateProject}
        >
          <Plus size={18} /> Create Project
        </Button>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary"
          onClick={onCreateTask}
        >
          <Plus size={18} /> Create Task
        </Button>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary"
          onClick={() => {
            toast.success('Navigating to Workspace Settings to invite member...');
            navigate('/settings');
          }}
        >
          <UserPlus size={18} /> Invite Member
        </Button>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary"
          onClick={() => {
            if (onUploadFile) {
              onUploadFile();
            } else {
              toast.success('Simulation: File uploaded successfully!');
            }
          }}
        >
          <FileUp size={18} /> Upload File
        </Button>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-3 bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary"
          onClick={() => {
            toast.success('Navigating to Reports...');
            navigate('/reports');
          }}
        >
          <FileBarChart size={18} /> Generate Report
        </Button>
      </CardContent>
    </Card>
  );
};

export default QuickActions;
