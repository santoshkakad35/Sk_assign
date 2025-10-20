import React, { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logoutUser } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  // Don't show navbar on auth pages for non-authenticated users
  if (!user && (location.pathname === '/login' || location.pathname === '/register')) {
    return null;
  }

  return (
    <nav className="navbar">
      {/* Your navbar content */}
      <div className="navbar-brand">
        <Link to="/" className="brand-link">
          <div className="brand-wrapper">
            <div className="logo">🚀</div>
            <span className="brand-text">NotionConnect</span>
          </div>
        </Link>
      </div>

      <div className="nav-menu">
        {user && (
          <>
            <Link 
              to="/" 
              className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
            >
              <span className="nav-icon">🏠</span>
              Home
            </Link>
            <Link 
              to="/integration" 
              className={`nav-item ${location.pathname === '/integration' ? 'active' : ''}`}
            >
              <span className="nav-icon">📋</span>
              Integration
            </Link>
          </>
        )}
      </div>

      <div className="user-section">
        {user ? (
          <div className="user-info">
            <span className="username">Hello, {user.username}</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        ) : (
          <div className="auth-buttons">
            <Link 
              to="/login" 
              className={`login-btn ${location.pathname === '/login' ? 'active' : ''}`}
            >
              Login
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;