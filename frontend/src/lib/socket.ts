import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';

class SocketService {
  private socket: Socket | null = null;
  private currentProjectId: string | null = null;

  connect() {
    if (this.socket) return;
    
    const token = useAuthStore.getState().user?.token;
    if (!token) return;

    this.socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('Connected to socket server');
      if (this.currentProjectId) {
        this.joinProject(this.currentProjectId);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from socket server');
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinProject(projectId: string) {
    this.currentProjectId = projectId;
    if (this.socket && this.socket.connected) {
      this.socket.emit('join_project', projectId);
    }
  }

  leaveProject(projectId: string) {
    if (this.currentProjectId === projectId) {
      this.currentProjectId = null;
    }
    if (this.socket && this.socket.connected) {
      this.socket.emit('leave_project', projectId);
    }
  }

  on(event: string, callback: (...args: any[]) => void) {
    if (!this.socket) this.connect();
    this.socket?.on(event, callback);
  }

  off(event: string, callback?: (...args: any[]) => void) {
    this.socket?.off(event, callback);
  }
}

export const socketService = new SocketService();
