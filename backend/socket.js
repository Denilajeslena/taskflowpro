const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;
// Simple in-memory presence tracking
const connectedUsers = new Map(); // userId -> Set(socketId)

module.exports = {
  init: (httpServer) => {
    io = new Server(httpServer, {
      cors: {
        origin: '*', // For development
        methods: ['GET', 'POST']
      }
    });

    io.use((socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Authentication error: Token missing'));
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        socket.user = decoded;
        next();
      } catch (err) {
        next(new Error('Authentication error: Invalid token'));
      }
    });

    io.on('connection', (socket) => {
      const userId = socket.user.id;
      
      // Add to presence map
      if (!connectedUsers.has(userId)) {
        connectedUsers.set(userId, new Set());
      }
      connectedUsers.get(userId).add(socket.id);
      
      // Broadcast online status globally
      io.emit('user_status', { userId, status: 'online' });

      // Join rooms
      socket.on('join_project', (projectId) => {
        socket.join(`project_${projectId}`);
      });

      socket.on('leave_project', (projectId) => {
        socket.leave(`project_${projectId}`);
      });

      socket.on('disconnect', () => {
        const userSockets = connectedUsers.get(userId);
        if (userSockets) {
          userSockets.delete(socket.id);
          if (userSockets.size === 0) {
            connectedUsers.delete(userId);
            // Broadcast offline status globally
            io.emit('user_status', { userId, status: 'offline' });
          }
        }
      });
    });

    return io;
  },
  
  getIO: () => {
    if (!io) {
      throw new Error('Socket.io not initialized!');
    }
    return io;
  },
  
  isUserOnline: (userId) => {
    return connectedUsers.has(userId);
  }
};
