import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import '../styles/Dashboard.css';

interface LocationState {
  requiredRole?: string;
}

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const state = location.state as LocationState;
  const requiredRole = state?.requiredRole;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Access Denied</h1>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="error-section">
          <h2>403 - Unauthorized</h2>
          <p>You do not have the required permissions to access this page.</p>
          {requiredRole && <p>Required role: <strong>{requiredRole}</strong></p>}
          <button onClick={handleBackToDashboard} className="btn-primary">
            Back to Dashboard
          </button>
        </section>
      </main>
    </div>
  );
};
