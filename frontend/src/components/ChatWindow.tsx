import React, { useEffect, useRef } from 'react';
import type { Message, User } from '../types/index';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import '../styles/ChatWindow.css';

interface ChatWindowProps {
  messages: Message[];
  users: User[];
  currentUserId: number;
  typingUserNames: string[];
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  users,
  currentUserId,
  typingUserNames,
}) => {
  const endRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUserNames]);

  const getUserById = (userId: number): User | undefined => {
    return users.find((u) => u.id === userId);
  };

  return (
    <div className="chat-window">
      <div className="messages-container">
        {messages.map((message) => {
          const user = getUserById(message.senderId);
          return (
            <MessageBubble
              key={message.id}
              message={message}
              username={message.username}
              avatar={message.avatar}
              isCurrentUser={message.senderId === currentUserId}
            />
          );
        })}
        <TypingIndicator typingUserNames={typingUserNames} />
        <div ref={endRef} />
      </div>
    </div>
  );
};
