import React, { useState } from 'react';
import { useUpdateTask } from '../../lib/hooks/useTasks';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../ui/Button';
import { MessageSquare, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import toast from 'react-hot-toast';

export const CommentsSection = ({ task }: { task: any }) => {
  const [newComment, setNewComment] = useState('');
  const { user } = useAuthStore();
  const { mutate: updateTask } = useUpdateTask();

  const handleAddComment = () => {
    if (!newComment.trim() || !user) return;

    const newCommentObj = {
      user: user._id, // the backend model expects object id but populate takes care of it, wait, we need to pass object id. Wait! The backend schema has `comments: [{ user: { type: ObjectId } }]`.
      content: newComment,
    };

    updateTask({ id: task._id, data: { comments: [...task.comments, newCommentObj] } }, {
      onSuccess: () => {
        setNewComment('');
        toast.success('Comment added');
      }
    });
  };

  const handleDeleteComment = (commentId: string) => {
    const updatedComments = task.comments.filter((c: any) => c._id !== commentId);
    updateTask({ id: task._id, data: { comments: updatedComments } });
  };

  return (
    <section>
      <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2 mb-3">
        <MessageSquare className="w-4 h-4" /> Comments ({task.comments?.length || 0})
      </h3>
      
      <div className="space-y-4 mb-4">
        {task.comments?.map((comment: any) => (
          <div key={comment._id} className="flex gap-3 group">
            <Avatar className="w-8 h-8 border-2 border-border">
              <AvatarImage src={comment.user?.avatar} />
              <AvatarFallback>{comment.user?.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 bg-background border-2 border-border p-3 relative">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold">{comment.user?.name || 'Unknown'}</span>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
              
              {(user?._id === comment.user?._id || user?._id === comment.user) && (
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 absolute -top-3 -right-3 bg-background border-2 border-border opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                  onClick={() => handleDeleteComment(comment._id)}
                >
                  <X className="w-3 h-3 text-red-500" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-4">
        <Avatar className="w-8 h-8 border-2 border-border flex-shrink-0">
          <AvatarImage src={user?.avatar} />
          <AvatarFallback>{user?.name?.charAt(0) || 'U'}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <textarea 
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full bg-background border-2 border-border p-3 text-sm min-h-[80px] focus:outline-none focus:border-primary transition-colors resize-y"
            placeholder="Add a comment... Type @ to mention someone."
          />
          <div className="flex justify-end mt-2">
            <Button size="sm" onClick={handleAddComment} disabled={!newComment.trim()}>Comment</Button>
          </div>
        </div>
      </div>
    </section>
  );
};
