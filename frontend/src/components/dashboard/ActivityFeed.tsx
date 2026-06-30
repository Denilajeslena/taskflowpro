import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { CheckCircle2, MessageSquare, Upload, GitPullRequest, FolderPlus, PlusCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const activities = [
  { id: 1, user: 'Sarah Jenkins', avatar: 'https://i.pravatar.cc/150?u=1', action: 'completed task', target: 'Homepage Redesign', time: '10 mins ago', icon: CheckCircle2, color: 'text-emerald-500' },
  { id: 2, user: 'Marcus Chen', avatar: 'https://i.pravatar.cc/150?u=2', action: 'added a comment to', target: 'API Integration', time: '1 hour ago', icon: MessageSquare, color: 'text-blue-500' },
  { id: 3, user: 'Denila (You)', avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026024d', action: 'uploaded file', target: 'Q3_Report.pdf', time: '2 hours ago', icon: Upload, color: 'text-purple-500' },
  { id: 4, user: 'Alex Rivera', avatar: 'https://i.pravatar.cc/150?u=4', action: 'merged PR #142 in', target: 'Auth Service', time: '3 hours ago', icon: GitPullRequest, color: 'text-emerald-500' },
  { id: 5, user: 'Jessica Wong', avatar: 'https://i.pravatar.cc/150?u=5', action: 'created project', target: 'Mobile App V2', time: 'Yesterday', icon: FolderPlus, color: 'text-primary' },
  { id: 6, user: 'Tom Harris', avatar: 'https://i.pravatar.cc/150?u=6', action: 'created task', target: 'Update Dependencies', time: 'Yesterday', icon: PlusCircle, color: 'text-amber-500' },
];

const ActivityFeed = () => {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Activity Feed</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative border-l-2 border-border ml-4 mt-4 space-y-8 pb-4">
          {activities.map((activity, index) => (
            <motion.div 
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
              className="relative pl-6"
            >
              <div className={`absolute -left-3 top-0 p-1 bg-background border-2 border-border rounded-none ${activity.color}`}>
                <activity.icon size={14} strokeWidth={3} />
              </div>
              <div className="flex flex-col gap-1 -mt-1.5">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={activity.avatar} />
                    <AvatarFallback>{activity.user[0]}</AvatarFallback>
                  </Avatar>
                  <p className="text-sm">
                    <span className="font-bold text-foreground">{activity.user}</span>
                    <span className="text-muted-foreground mx-1">{activity.action}</span>
                    <span className="font-bold text-foreground">{activity.target}</span>
                  </p>
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{activity.time}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityFeed;
