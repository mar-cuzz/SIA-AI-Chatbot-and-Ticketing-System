import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>AI Chatbot & Ticketing System</h1>
          <p>Welcome to your dashboard</p>
        </div>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        <div className="welcome-card">
          <h2>Welcome, {user?.firstName || user?.username || 'User'}!</h2>
          <div className="user-info">
            <div className="info-item">
              <span className="info-label">Username:</span>
              <span className="info-value">{user?.username}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email:</span>
              <span className="info-value">{user?.email}</span>
            </div>
            {user?.firstName && (
              <div className="info-item">
                <span className="info-label">Name:</span>
                <span className="info-value">
                  {user?.firstName} {user?.lastName || ''}
                </span>
              </div>
            )}
            <div className="info-item">
              <span className="info-label">Account Status:</span>
              <span className={`info-value status ${user?.isActive ? 'active' : 'inactive'}`}>
                {user?.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>AI Chatbot</h3>
            <p>Interact with our intelligent chatbot for instant support</p>
            <button className="feature-button">Coming Soon</button>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎫</div>
            <h3>Ticket System</h3>
            <p>Create and manage support tickets efficiently</p>
            <button className="feature-button">Coming Soon</button>
          </div>

          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Analytics</h3>
            <p>View your activity and ticket statistics</p>
            <button className="feature-button">Coming Soon</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

