import { Server } from 'socket.io';
import { verifyToken } from './utils/jwt.js';
import { Message } from './models/message.model.js';

// Map of userId -> socket ID for routing direct messages
const userSockets = new Map<number, string>();

/**
 * Initializes the Socket.io server, sets up JWT authentication middleware,
 * and configures event listeners for real-time one-to-one chat.
 */
export function initSocket(io: Server) {
  // Middleware to authenticate socket connections using JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: Token missing'));
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return next(new Error('Authentication error: Invalid or expired token'));
    }

    // Attach user information to socket session
    socket.data = { userId: decoded.userId, email: decoded.email };
    next();
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    console.log(`[Socket] User ${userId} connected with socket ID: ${socket.id}`);

    // Register active user socket
    userSockets.set(userId, socket.id);

    // Notify all clients that this user has come online
    io.emit('user_status', { userId, status: 'online' });

    // Handle sending a private 1-on-1 message
    socket.on('send_message', async (data: { receiverId: number; content: string }, callback) => {
      try {
        const { receiverId, content } = data;
        if (!receiverId || !content || content.trim() === '') {
          if (callback) callback({ error: 'Receiver ID and content are required' });
          return;
        }

        // Save the message in the SQLite database
        const msg = await Message.create({
          senderId: userId,
          receiverId,
          content: content.trim(),
        });

        const messagePayload = {
          id: msg.id,
          senderId: msg.senderId,
          receiverId: msg.receiverId,
          content: msg.content,
          createdAt: msg.createdAt,
        };

        // Forward the message to the receiver if online
        const receiverSocketId = userSockets.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receive_message', messagePayload);
        }

        // Send confirmation/acknowledgement back to the sender
        if (callback) {
          callback({ success: true, message: messagePayload });
        }
      } catch (error) {
        console.error('[Socket] Error handling send_message:', error);
        if (callback) callback({ error: 'Failed to process message' });
      }
    });

    // Handle user disconnect
    socket.on('disconnect', () => {
      console.log(`[Socket] User ${userId} disconnected`);
      userSockets.delete(userId);

      // Notify other users that this user is now offline
      io.emit('user_status', { userId, status: 'offline' });
    });
  });
}
