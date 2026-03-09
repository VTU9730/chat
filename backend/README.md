# Real-Time Chat Application - Backend

A Node.js/Express backend server with WebSocket support for a real-time chat application using PostgreSQL and JWT authentication.

## Prerequisites

- **Node.js** v16 or higher
- **PostgreSQL** v12 or higher (running and accessible)
- **npm** or **yarn**

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up PostgreSQL Database

First, create a PostgreSQL database:

```bash
# Using psql command line
psql -U postgres -c "CREATE DATABASE chat_app;"
```

Or using your PostgreSQL GUI tool, create a new database named `chat_app`.

### 3. Configure Environment Variables

Create a `.env` file in the backend directory (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/chat_app
JWT_SECRET=your-super-secret-key-change-this-in-production
PORT=3001
FRONTEND_URL=http://localhost:5173
```

### 4. Run Database Migrations

Create tables and schema:

```bash
npm run migrate
```

This will create the `users` and `messages` tables.

### 5. Start the Server

For development with auto-reload:

```bash
npm run dev
```

For production:

```bash
npm start
```

The server will start on `http://localhost:3001` with WebSocket support on `ws://localhost:3001`.

## API Endpoints

### Authentication

#### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securepassword"
}

Response:
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "username": "john_doe",
    "avatar": "https://api.dicebear.com/..."
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Login User
```
POST /api/auth/login
Content-Type: application/json

{
  "username": "john_doe",
  "password": "securepassword"
}

Response:
{
  "message": "Login successful",
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>

Response:
{
  "id": 1,
  "username": "john_doe",
  "avatar": "https://api.dicebear.com/..."
}
```

#### Get All Users
```
GET /api/auth/users

Response:
[
  {
    "id": 1,
    "username": "john_doe",
    "avatar": "https://api.dicebear.com/..."
  },
  ...
]
```

### Messages

#### Get Messages
```
GET /api/messages?limit=100&offset=0

Response:
[
  {
    "id": 1,
    "senderId": 1,
    "text": "Hello, everyone!",
    "timestamp": "2024-01-15T10:30:00Z",
    "username": "john_doe",
    "avatar": "https://api.dicebear.com/..."
  },
  ...
]
```

#### Send Message (requires auth)
```
POST /api/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "text": "Hello, world!"
}

Response:
{
  "id": 1,
  "senderId": 1,
  "text": "Hello, world!",
  "timestamp": "2024-01-15T10:30:00Z",
  "username": "john_doe",
  "avatar": "https://api.dicebear.com/..."
}
```

## WebSocket Connection

Connect to the WebSocket server with a token:

```javascript
const token = 'your-jwt-token';
const ws = new WebSocket(`ws://localhost:3001?token=${token}`);
```

### WebSocket Message Types

#### Receive Messages
```json
{
  "type": "message",
  "id": 1,
  "senderId": 1,
  "text": "Hello!",
  "timestamp": "2024-01-15T10:30:00Z",
  "username": "john_doe",
  "avatar": "https://api.dicebear.com/..."
}
```

#### User Joined
```json
{
  "type": "user-joined",
  "user": {
    "id": 1,
    "username": "john_doe",
    "avatar": "https://api.dicebear.com/..."
  }
}
```

#### User Left
```json
{
  "type": "user-left",
  "userId": 1
}
```

#### User Typing
```json
{
  "type": "user-typing",
  "userId": 1,
  "username": "john_doe"
}
```

#### User Stopped Typing
```json
{
  "type": "user-stop-typing",
  "userId": 1
}
```

#### Send Message (Client -> Server)
```json
{
  "type": "message",
  "text": "Hello, world!"
}
```

#### Send Typing Indicator (Client -> Server)
```json
{
  "type": "typing"
}
```

#### Stop Typing Indicator (Client -> Server)
```json
{
  "type": "stop-typing"
}
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  avatar VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Messages Table
```sql
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  sender_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Make sure the database `chat_app` exists

### Migration Fails
```bash
# Check if tables exist
psql -U postgres -d chat_app -c "\dt"

# Drop and recreate if needed (warning: will delete all data)
psql -U postgres -d chat_app -c "DROP TABLE IF EXISTS messages CASCADE;"
psql -U postgres -d chat_app -c "DROP TABLE IF EXISTS users CASCADE;"
npm run migrate
```

### WebSocket Connection Fails
- Check that the token is valid
- Ensure the frontend is using the correct WebSocket URL
- Check browser console for connection errors

### Port Already in Use
- Change `PORT` in `.env`
- Or kill the process using port 3001:
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <pid> /F

# macOS/Linux
lsof -i :3001
kill <pid>
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | required |
| `JWT_SECRET` | Secret key for JWT tokens | required |
| `JWT_EXPIRES_IN` | JWT token expiration time | 7d |
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment (development/production) | development |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |

## Project Structure

```
backend/
├── lib/
│   ├── auth.js          # JWT and password utilities
│   ├── database.js      # PostgreSQL connection
│   └── websocket.js     # WebSocket server
├── middleware/
│   └── auth.js          # Authentication middleware
├── routes/
│   ├── auth.js          # Authentication endpoints
│   └── messages.js      # Messages endpoints
├── scripts/
│   └── migrate.js       # Database migrations
├── server.js            # Express server
├── package.json         # Dependencies
└── .env.example         # Environment variables template
```

## License

MIT
