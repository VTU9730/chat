# Chat Application

A modern, real-time chat application built with React and TypeScript. This frontend application features a beautiful UI with multiple user support, typing indicators, and message history.

## Features

✨ **User Switching** - Switch between different users to simulate multi-user conversations
💬 **Real-time Messaging** - Send and receive messages with timestamps
👤 **User Profiles** - Each user has a unique avatar and profile
⌨️ **Typing Indicators** - See when other users are typing
📱 **Responsive Design** - Works great on different screen sizes
🎨 **Modern UI** - Beautiful gradient backgrounds and smooth animations

## Project Structure

```
src/
├── components/
│   ├── ChatApp.tsx           # Main chat application component
│   ├── ChatWindow.tsx        # Message display area
│   ├── MessageBubble.tsx     # Individual message component
│   ├── MessageInput.tsx      # Message input form
│   ├── TypingIndicator.tsx   # Typing status component
│   ├── UserInfo.tsx          # User profile and switcher
│   └── index.ts              # Component exports
├── types/
│   └── chat.ts               # TypeScript type definitions
├── styles/
│   ├── ChatApp.css           # Main app styling
│   ├── ChatWindow.css        # Message area styling
│   ├── MessageBubble.css     # Message styling
│   ├── MessageInput.css      # Input styling
│   ├── TypingIndicator.css   # Typing indicator styling
│   └── UserInfo.css          # User info styling
├── App.tsx                   # App component wrapper
└── main.tsx                  # Application entry point
```

## Running the Application

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Build for production**
   ```bash
   npm run build
   ```

## How to Use

1. **Send Messages** - Type your message in the input field at the bottom and press Send or Enter
2. **Switch Users** - Click on the user avatars on the left sidebar to switch between users
3. **See Typing Indicators** - When you start typing, other users will see a typing indicator
4. **View Message History** - All messages are displayed in the chat window with timestamps

## Mock Users

The application includes 3 pre-configured users:
- **Alice** - First user (default)
- **Bob** - Second user
- **Charlie** - Third user

When you switch users, other users will occasionally show typing indicators to simulate a real conversation.

## Styling

The application uses modern CSS with:
- **Gradient backgrounds** for a modern look
- **Smooth animations** for messages and interactions
- **Responsive layout** that works on different screen sizes
- **Custom scrollbar** styling in the message area

## Technologies Used

- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **CSS3** - Styling and animations

## Future Enhancements

Potential features for future versions:
- Backend integration with WebSocket for real-time messaging
- User authentication
- Message persistence in a database
- File and image sharing
- Voice/video chat
- Message reactions and emojis
- User presence indicators
- Search functionality
- Message editing and deletion
