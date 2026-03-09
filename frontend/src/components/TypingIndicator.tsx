import React from 'react';
import '../styles/TypingIndicator.css';

interface TypingIndicatorProps {
  typingUserNames: string[];
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ typingUserNames }) => {
  if (typingUserNames.length === 0) {
    return null;
  }

  return (
    <div className="typing-indicator">
      <div className="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <span className="typing-text">
        {typingUserNames.join(', ')} {typingUserNames.length === 1 ? 'is' : 'are'} typing...
      </span>
    </div>
  );
};
