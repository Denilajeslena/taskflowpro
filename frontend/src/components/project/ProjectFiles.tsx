import React, { useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { FileText, Image as ImageIcon, UploadCloud, Download, Trash2, FileCode, Archive } from 'lucide-react';
import { useProjectFiles, useUploadFile, useDeleteFile } from '../../lib/hooks/useFiles';
import toast from 'react-hot-toast';

const getFileIcon = (type: string) => {
  if (type.includes('pdf')) return <FileText className="w-5 h-5 text-red-500" />;
  if (type.includes('image')) return <ImageIcon className="w-5 h-5 text-purple-500" />;
  if (type.includes('zip') || type.includes('tar') || type.includes('rar')) return <Archive className="w-5 h-5 text-orange-500" />;
  if (type.includes('javascript') || type.includes('typescript') || type.includes('html') || type.includes('css')) return <FileCode className="w-5 h-5 text-blue-500" />;
  return <FileText className="w-5 h-5 text-gray-500" />;
};

const formatSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const ProjectFiles = ({ projectId }: { projectId: string }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: files, isLoading } = useProjectFiles(projectId);
  const { mutate: uploadFile, isPending: isUploading } = useUploadFile();
  const { mutate: deleteFile } = useDeleteFile();

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error('File exceeds maximum size of 50MB');
      return;
    }

    uploadFile(
      { projectId, file },
      {
        onSuccess: () => {
          toast.success('File uploaded successfully!');
          if (fileInputRef.current) fileInputRef.current.value = '';
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to upload file');
        }
      }
    );
  };

  const handleDelete = (fileId: string) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    deleteFile(
      { projectId, fileId },
      {
        onSuccess: () => {
          toast.success('File deleted successfully');
        },
        onError: (err: any) => {
          toast.error(err.response?.data?.message || 'Failed to delete file');
        }
      }
    );
  };

  const handleDownload = (file: any) => {
    // Open the direct upload static link hosted on backend
    const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const host = backendUrl.replace('/api', '');
    window.open(`${host}${file.url}`, '_blank');
  };

  return (
    <Card className="h-full">
      <CardHeader className="py-4 flex flex-row items-center justify-between">
        <CardTitle className="text-xl">Project Documents</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />

        <div 
          onClick={handleUploadClick}
          className={`border-2 border-dashed border-border p-6 flex flex-col items-center justify-center text-center hover:bg-secondary/20 transition-colors cursor-pointer group ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold">{isUploading ? 'Uploading file...' : 'Click to upload files'}</p>
          <p className="text-xs text-muted-foreground mt-1">Maximum upload file size: 50MB</p>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading files...</p>
        ) : !files || files.length === 0 ? (
          <div className="text-center py-6 text-sm text-muted-foreground">No files uploaded yet.</div>
        ) : (
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {files.map((file: any) => (
              <div key={file._id} className="flex items-center justify-between p-2 hover:bg-secondary/50 transition-colors border-2 border-transparent hover:border-border group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-background border-2 border-border flex items-center justify-center shrink-0">
                    {getFileIcon(file.type)}
                  </div>
                  <div className="overflow-hidden min-w-0">
                    <p className="font-bold text-sm truncate max-w-[200px]" title={file.name}>{file.name}</p>
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                      {formatSize(file.size)} • {new Date(file.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} • by {file.uploadedBy?.name || 'User'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDownload(file)}>
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700" onClick={() => handleDelete(file._id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProjectFiles;
