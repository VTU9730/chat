import React, { useState } from 'react';
import '../styles/MessageInput.css';

interface MessageInputProps {
  onSendMessage: (text: string) => void;
  onTypingStart: () => void;
  onTypingEnd: () => void;
  isConnected: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  onTypingStart,
  onTypingEnd,
  isConnected,
}) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInput(newValue);

    if (newValue.length > 0 && !isTyping) {
      setIsTyping(true);
      onTypingStart();
    } else if (newValue.length === 0 && isTyping) {
      setIsTyping(false);
      onTypingEnd();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && isConnected) {
      onSendMessage(input);
      setInput('');
      setIsTyping(false);
      onTypingEnd();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="message-input-form">
      <input
        type="text"
        value={input}
        onChange={handleChange}
        placeholder={isConnected ? "Type a message..." : "Connecting..."}
        className="message-input"
        disabled={!isConnected}
      />
      <button type="submit" className="send-button" disabled={!isConnected}>
        {isConnected ? 'Send' : 'Offline'}
      </button>
    </form>
  );
};
