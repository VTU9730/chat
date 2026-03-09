export interface User {
  id: number;
  username: string;
  avatar: string;
}

export interface Message {
  id: number;
  senderId: number;
  text: string;
  timestamp: string;
  username: string;
  avatar: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface ChatState {
  messages: Message[];
  users: User[];
  typingUsers: Set<number>;
}
