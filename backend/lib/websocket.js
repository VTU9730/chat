import { WebSocketServer } from 'ws';
import { verifyToken, extractTokenFromWS } from '../lib/auth.js';
import db from '../lib/database.js';

// Store active connections with user info
const connections = new Map();
// Track connections per user (userId -> Set of WebSocket connections)
const userConnections = new Map();

export function createWebSocketServer(server) {
  const wss = new WebSocketServer({ 
    server,
    verifyClient: (info, callback) => {
      try {
        const token = extractTokenFromWS(info.req.url);
        const decoded = verifyToken(token);
        
        if (!decoded) {
          callback(false, 401, 'Unauthorized');
          return;
        }
        
        // Attach userId to request for later use
        info.req.userId = decoded.userId;
        callback(true);
      } catch (error) {
        callback(false, 401, 'Unauthorized');
      }
    },
  });

  wss.on('connection', async (ws, req) => {
    const userId = req.userId;
    
    try {
      // Get user info
      const result = await db.query(
        'SELECT id, username, avatar FROM users WHERE id = $1',
        [userId]
      );
      
      if (result.rows.length === 0) {
        ws.close(1008, 'User not found');
        return;
      }
      
      const user = result.rows[0];
      
      // Check if this user is already connected (first time?)
      const isNewUser = !userConnections.has(userId);
      
      // Store connection
      connections.set(ws, {
        userId: user.id,
        username: user.username,
        avatar: user.avatar,
      });
      
      // Add to user connections tracking
      if (!userConnections.has(userId)) {
        userConnections.set(userId, new Set());
      }
      userConnections.get(userId).add(ws);
      
      console.log(`✓ User ${user.username} (${user.id}) connected (connections: ${userConnections.get(userId).size})`);
      
      // Send active users to new client (deduplicated by userId)
      const activeUserIds = new Set();
      const activeUsers = [];
      
      connections.forEach((conn) => {
        if (!activeUserIds.has(conn.userId)) {
          activeUserIds.add(conn.userId);
          activeUsers.push({
            id: conn.userId,
            username: conn.username,
            avatar: conn.avatar,
          });
        }
      });
      
      ws.send(JSON.stringify({
        type: 'active-users',
        users: activeUsers,
      }));
      
      // Notify all OTHER clients about user join ONLY if it's their first connection
      if (isNewUser) {
        broadcastUserStatusExcept(ws, {
          type: 'user-joined',
          user: {
            id: user.id,
            username: user.username,
            avatar: user.avatar,
          },
        });
      }
      
      // Handle messages
      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data);
          
          if (message.type === 'message') {
            // Save message to database
            const saveResult = await db.query(
              'INSERT INTO messages (sender_id, text) VALUES ($1, $2) RETURNING id, created_at',
              [userId, message.text]
            );
            
            const dbMessage = saveResult.rows[0];
            
            // Broadcast to all clients
            broadcastMessage({
              type: 'message',
              id: dbMessage.id,
              senderId: userId,
              text: message.text,
              timestamp: dbMessage.created_at,
              username: user.username,
              avatar: user.avatar,
            });
          } else if (message.type === 'typing') {
            // Broadcast typing indicator
            broadcast({
              type: 'user-typing',
              userId: userId,
              username: user.username,
            });
          } else if (message.type === 'stop-typing') {
            // Broadcast stop typing
            broadcast({
              type: 'user-stop-typing',
              userId: userId,
            });
          }
        } catch (error) {
          console.error('Message handling error:', error);
        }
      });
      
      // Handle disconnect
      ws.on('close', () => {
        const userConns = userConnections.get(userId);
        if (userConns) {
          userConns.delete(ws);
          
          // Only notify if this was the last connection from this user
          if (userConns.size === 0) {
            userConnections.delete(userId);
            console.log(`✗ User ${user.username} (${user.id}) disconnected (no more connections)`);
            
            // Notify all clients about user leave
            broadcastUserStatus({
              type: 'user-left',
              userId: user.id,
            });
          } else {
            console.log(`✗ User ${user.username} (${user.id}) disconnected (connections: ${userConns.size})`);
          }
        }
        
        connections.delete(ws);
      });
      
      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
      });
    } catch (error) {
      console.error('Connection setup error:', error);
      ws.close(1011, 'Server error');
    }
  });

  return wss;
}

// Broadcast message to all clients
function broadcastMessage(data) {
  const message = JSON.stringify(data);
  connections.forEach((_, ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

// Broadcast to all clients except sender
function broadcast(data) {
  const message = JSON.stringify(data);
  connections.forEach((_, ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

// Broadcast user status to all clients
function broadcastUserStatus(data) {
  const message = JSON.stringify(data);
  connections.forEach((_, ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

// Broadcast user status to all clients except one
function broadcastUserStatusExcept(excludeWs, data) {
  const message = JSON.stringify(data);
  connections.forEach((_, ws) => {
    if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    }
  });
}

export function getActiveUsersCount() {
  return userConnections.size;
}

export function closeAllConnections() {
  return new Promise((resolve) => {
    connections.forEach((_, ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    });
    connections.clear();
    userConnections.clear();
    resolve();
  });
}
