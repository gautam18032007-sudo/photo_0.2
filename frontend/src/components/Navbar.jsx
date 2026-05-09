import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import "../styles/navbar.css";

export default function Navbar() {
  const loc = useLocation();
  const nav = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const isAuth = loc.pathname === "/login" || loc.pathname === "/register";
  
  if (isAuth) return null;

  const handleLogout = () => {
    logout();
    nav("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        🎬 AI Editor Studio
      </Link>

      <div className="navbar-links">
        <Link to="/dashboard" className="nav-link">
          Dashboard
        </Link>
        <Link to="/editor" className="nav-link">
          Editor
        </Link>
      </div>

      <div className="navbar-actions">
        {isAuthenticated && user ? (
          <div className="user-menu">
            <span className="user-name">{user.email}</span>
            <button className="btn btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <>
            <Link to="/login" className="nav-link">
              Sign in
            </Link>
            <Link to="/register" className="btn btn-primary">
              Start Free →
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
