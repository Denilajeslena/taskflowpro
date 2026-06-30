import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { GitBranch, GitCommit, GitPullRequest, ExternalLink } from 'lucide-react';

const DevelopmentPanel = () => {
  return (
    <Card className="h-full border-primary/20 bg-primary/5">
      <CardHeader className="py-4 border-primary/20 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-primary" />
          <CardTitle className="text-xl">Development</CardTitle>
        </div>
        <Button variant="outline" size="sm" className="h-8 text-xs gap-1 border-primary/50 hover:bg-primary hover:text-white">
          Manage <ExternalLink className="w-3 h-3" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6 pt-4">
        
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 border-2 border-primary/20 bg-background">
            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1">Repository</p>
            <p className="font-bold text-sm truncate">taskflow-pro/mobile-app</p>
          </div>
          <div className="p-3 border-2 border-primary/20 bg-background">
            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1">Default Branch</p>
            <div className="flex items-center gap-1 text-sm font-bold">
              <GitBranch className="w-4 h-4 text-primary" /> main
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Recent Commits</h4>
            <span className="text-xs font-bold text-primary">View History</span>
          </div>
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="mt-1">
                <GitCommit className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">Fix navigation bug on iOS</p>
                <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground mt-1">
                  <span>mikekowalski</span>
                  <span>•</span>
                  <span>2 hours ago</span>
                  <span>•</span>
                  <span className="text-foreground font-mono bg-secondary px-1 rounded-sm">a1b2c3d</span>
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="mt-1">
                <GitCommit className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">Update auth token interceptor</p>
                <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground mt-1">
                  <span>mikekowalski</span>
                  <span>•</span>
                  <span>5 hours ago</span>
                  <span>•</span>
                  <span className="text-foreground font-mono bg-secondary px-1 rounded-sm">f8e7d6c</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t-2 border-primary/20">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Open Pull Requests</h4>
            <Badge className="bg-orange-500 text-white">2 Needs Review</Badge>
          </div>
          <div className="p-3 border-2 border-primary/20 bg-background hover:border-primary transition-colors cursor-pointer group">
            <div className="flex gap-2">
              <GitPullRequest className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold leading-tight group-hover:text-primary transition-colors">Feature: Push Notifications implementation</p>
                <p className="text-[10px] font-bold text-muted-foreground mt-1">#42 opened yesterday by sarahjenkins</p>
              </div>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
};

// Assuming Badge isn't explicitly imported above but is used. Let me add it.
import { Badge } from '../ui/Badge';
export default DevelopmentPanel;
