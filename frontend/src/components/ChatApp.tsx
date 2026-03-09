import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Message, User } from '../types/index';
import { useAuth } from '../context/AuthContext';
import { apiService, getWSUrl } from '../services/api';
import { ChatWindow } from './ChatWindow';
import { MessageInput } from './MessageInput';
import { UserInfo } from './UserInfo';
import { AuthForm } from './AuthForm';
import '../styles/ChatApp.css';

export const ChatApp: React.FC = () => {
  const { user, token, logout } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load message history on mount
  useEffect(() => {
    if (token && user) {
      loadMessageHistory();
    }
  }, [token, user]);

  const loadMessageHistory = async () => {
    try {
      const messagesData = await apiService.getMessages(100, 0);
      setMessages(messagesData);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  // WebSocket connection
  useEffect(() => {
    if (!token || !user) return;

    try {
      const wsUrl = getWSUrl(token);
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('✓ WebSocket connected');
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'message') {
            setMessages((prev) => [...prev, data]);
            // Remove typing indicator when message received
            setTypingUsers((prev) => {
              const next = new Set(prev);
              next.delete(data.senderId);
              return next;
            });
          } else if (data.type === 'user-joined') {
            setUsers((prev) => [...prev, data.user]);
          } else if (data.type === 'user-left') {
            setUsers((prev) => prev.filter((u) => u.id !== data.userId));
            setTypingUsers((prev) => {
              const next = new Set(prev);
              next.delete(data.userId);
              return next;
            });
          } else if (data.type === 'active-users') {
            setUsers(data.users);
          } else if (data.type === 'user-typing') {
            setTypingUsers((prev) => new Set([...prev, data.userId]));
          } else if (data.type === 'user-stop-typing') {
            setTypingUsers((prev) => {
              const next = new Set(prev);
              next.delete(data.userId);
              return next;
            });
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

      ws.onclose = () => {
        console.log('✗ WebSocket disconnected');
        setIsConnected(false);
      };

      wsRef.current = ws;

      return () => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.close();
        }
      };
    } catch (error) {
      console.error('Failed to establish WebSocket connection:', error);
    }
  }, [token, user]);

  const sendMessage = useCallback(
    (text: string) => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'message',
            text,
          })
        );
      }
    },
    []
  );

  const handleTypingStart = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'typing' }));
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'stop-typing' }));
      }
    }, 3000);
  }, []);

  const handleTypingEnd = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'stop-typing' }));
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, []);

  const getTypingUserNames = (): string[] => {
    return Array.from(typingUsers)
      .map((userId) => {
        const typingUser = users.find((u) => u.id === userId);
        return typingUser?.username || 'Unknown';
      })
      .filter((name) => name !== user?.username);
  };

  if (!user || !token) {
    return <AuthForm />;
  }

  return (
    <div className="chat-app">
      <UserInfo
        user={user}
        users={users}
        isConnected={isConnected}
        onLogout={logout}
      />
      <div className="chat-container">
        <ChatWindow
          messages={messages}
          users={users}
          currentUserId={user.id}
          typingUserNames={getTypingUserNames()}
        />
        <MessageInput
          onSendMessage={sendMessage}
          onTypingStart={handleTypingStart}
          onTypingEnd={handleTypingEnd}
          isConnected={isConnected}
        />
      </div>
    </div>
  );
};
