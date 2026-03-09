# Real-Time Chat Application - Complete Setup Guide

A modern, real-time chat application with React frontend and Node.js backend. Built with WebSocket technology, JWT authentication, and PostgreSQL.

## 🚀 Quick Start

### Prerequisites

- Node.js v16+ and npm
- PostgreSQL v12+
- Git (optional)

### 1. Database Setup

First, create a PostgreSQL database:

```bash
# Using psql
psql -U postgres -c "CREATE DATABASE chat_app;"
```

### 2. Backend Setup

Navigate to the backend directory and install dependencies:

```bash
cd backend
npm install
```

Configure environment variables by creating a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` and update the database URL if needed:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/chat_app
JWT_SECRET=your-super-secret-key-change-this-in-production
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

Run database migrations:

```bash
npm run migrate
```

Start the backend server:

```bash
npm run dev
```

You should see:
```
╔════════════════════════════════════════╗
║   Chat App Backend Server Running      ║
╠════════════════════════════════════════╣
║ HTTP Server:  http://localhost:3001    ║
║ WebSocket:    ws://localhost:3001      ║
║ Environment:  development              ║
╚════════════════════════════════════════╝
```

### 3. Frontend Setup

In a new terminal, navigate to the frontend directory:

```bash
cd frontend
npm install
```

Configure environment variables:

```
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=localhost:3001
```

These are already set in `.env.local`.

Start the development server:

```bash
npm run dev
```

The application will open at `http://localhost:5173`

## 📝 Features

✅ **Real-Time Messaging** - WebSocket-powered instant messaging
✅ **User Authentication** - JWT token-based login/registration
✅ **User Presence** - See active users and their online status
✅ **Typing Indicators** - Know when someone is typing
✅ **Message History** - Load previous messages on connect
✅ **Auto-Scrolling** - Chat window auto-scrolls to latest message
✅ **Beautiful UI** - Modern, gradient design with smooth animations
✅ **Responsive Design** - Works on desktop and mobile devices

## 🏗️ Project Structure

```
.
├── backend/
│   ├── lib/
│   │   ├── auth.js          # JWT & password utilities
│   │   ├── database.js      # PostgreSQL connection
│   │   └── websocket.js     # WebSocket server
│   ├── middleware/
│   │   └── auth.js          # Auth middleware
│   ├── routes/
│   │   ├── auth.js          # Auth endpoints
│   │   └── messages.js      # Messages endpoints
│   ├── scripts/
│   │   └── migrate.js       # Database migrations
│   ├── server.js            # Express server
│   ├── package.json
│   ├── README.md            # Backend documentation
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatApp.tsx           # Main app component
│   │   │   ├── ChatWindow.tsx        # Messages display
│   │   │   ├── MessageBubble.tsx     # Single message
│   │   │   ├── MessageInput.tsx      # Input form
│   │   │   ├── TypingIndicator.tsx   # Typing status
│   │   │   ├── UserInfo.tsx          # User sidebar
│   │   │   ├── AuthForm.tsx          # Login/Register form
│   │   │   └── index.ts              # Exports
│   │   ├── context/
│   │   │   └── AuthContext.tsx       # Auth state management
│   │   ├── services/
│   │   │   └── api.ts                # API client
│   │   ├── types/
│   │   │   └── index.ts              # TypeScript types
│   │   ├── styles/
│   │   │   ├── ChatApp.css
│   │   │   ├── ChatWindow.css
│   │   │   ├── MessageBubble.css
│   │   │   ├── MessageInput.css
│   │   │   ├── TypingIndicator.css
│   │   │   ├── UserInfo.css
│   │   │   └── AuthForm.css
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env.local           # Environment variables
│   ├── vite.config.ts
│   └── package.json
│
└── README.md (this file)
```

## 🔐 Authentication Flow

1. **Register** - User creates account with username and password
   - Password is hashed with bcryptjs
   - Unique avatar is generated using DiceBear API
   - JWT token is issued

2. **Login** - User logs in with credentials
   - Password is verified
   - JWT token is issued
   - Token is stored in localStorage

3. **WebSocket** - Token is used to establish WebSocket connection
   - Token is passed as query parameter
   - Server verifies token before establishing connection
   - Auto-reconnect on page reload using saved token

## 📡 WebSocket Message Protocol

### Message Format
```json
{
  "type": "message",
  "text": "Hello, world!"
}
```

### Typing Indicator
```json
{
  "type": "typing"
}
```

### Types Defined
- `message` - Send a chat message
- `typing` - Indicate user is typing
- `stop-typing` - Indicate user stopped typing

### Server Messages
- `message` - New message received
- `user-joined` - User joined the chat
- `user-left` - User left the chat
- `user-typing` - User is typing
- `user-stop-typing` - User stopped typing
- `active-users` - List of active users

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)
- `GET /api/auth/users` - Get all users

### Messages
- `GET /api/messages` - Get message history
- `POST /api/messages` - Send message (requires auth)

See [Backend README](./backend/README.md) for detailed API documentation.

## 🛠️ Troubleshooting

### Backend Won't Start

**Port 3001 already in use:**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <pid> /F

# macOS/Linux
lsof -i :3001
kill <pid>
```

**Database connection error:**
- Ensure PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Verify database `chat_app` exists

**Migration fails:**
```bash
# Reset database (⚠️ removes all data)
psql -U postgres -d chat_app -c "DROP TABLE IF EXISTS messages CASCADE;"
psql -U postgres -d chat_app -c "DROP TABLE IF EXISTS users CASCADE;"
npm run migrate
```

### Frontend Won't Connect

**WebSocket connection fails:**
- Ensure backend is running
- Check `VITE_WS_URL` in `.env.local`
- Check browser console for errors
- Verify token is valid

**API errors:**
- Check `VITE_API_URL` in `.env.local`
- Ensure backend is running on correct port
- Check CORS configuration in `server.js`

### Messages Not Saving

- Check database connection
- Run migrations: `npm run migrate`
- Check backend logs for errors

## 🚀 Deployment

### Backend (Node.js)

1. Set environment variables in production:
```env
DATABASE_URL=your_production_db_url
JWT_SECRET=use_a_strong_secret_key
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
```

2. Deploy to hosting service (Heroku, Render, Railway, etc.)

### Frontend (React/Vite)

1. Build for production:
```bash
npm run build
```

2. Deploy `dist/` folder to static hosting (Vercel, Netlify, etc.)

3. Update `VITE_API_URL` and `VITE_WS_URL` for production URLs

## 📚 Technology Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- CSS3

**Backend:**
- Node.js & Express
- WebSocket (ws library)
- PostgreSQL
- JWT Authentication
- bcryptjs for password hashing

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT

## 📞 Support

For issues or questions, please check the individual README files:
- [Backend Documentation](./backend/README.md)
- [Frontend Documentation](./frontend/README.md)

---

**Happy Chatting! 💬**
