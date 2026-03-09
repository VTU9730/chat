import type { Message } from '../types/index';
import '../styles/MessageBubble.css';

interface MessageBubbleProps {
  message: Message;
  username: string;
  avatar: string;
  isCurrentUser: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  username,
  avatar,
  isCurrentUser,
}) => {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className={`message-bubble ${isCurrentUser ? 'current-user' : 'other-user'}`}>
      <div className="message-header">
        <img src={avatar} alt={username} className="avatar" />
        <div className="user-info">
          <span className="username">{username}</span>
          <span className="timestamp">{formatTime(message.timestamp)}</span>
        </div>
      </div>
      <div className="message-text">{message.text}</div>
    </div>
  );
};
