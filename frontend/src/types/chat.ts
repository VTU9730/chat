export interface User {
  id: string;
  name: string;
  avatar: string;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
}

export interface ChatState {
  messages: Message[];
  users: User[];
  currentUserId: string;
  typingUsers: Set<string>;
}
