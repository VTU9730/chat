import React from 'react';
import type { User } from '../types/index';
import '../styles/UserInfo.css';

interface UserInfoProps {
  user: User;
  users: User[];
  isConnected: boolean;
  onLogout: () => void;
}

export const UserInfo: React.FC<UserInfoProps> = ({
  user,
  users,
  isConnected,
  onLogout,
}) => {
  return (
    <div className="user-info-container">
      <div className="user-display">
        <img src={user.avatar} alt={user.username} className="user-avatar" />
        <div className="user-details">
          <h2>{user.username}</h2>
          <p className={`status ${isConnected ? 'online' : 'offline'}`}>
            {isConnected ? 'online' : 'offline'}
          </p>
        </div>
      </div>

      <div className="active-users">
        <p className="active-users-label">
          Active Users ({users.length})
        </p>
        <div className="user-list">
          {users.map((u) => (
            <div
              key={u.id}
              className="user-item"
              title={u.username}
            >
              <img src={u.avatar} alt={u.username} />
              <span className="user-badge">{u.username[0].toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>

      <button className="logout-button" onClick={onLogout}>
        Sign Out
      </button>
    </div>
  );
};
