import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import api from "../api/axios";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);
  const [messages, setMessages] = useState([]);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("skillswap_theme") !== "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    localStorage.setItem("skillswap_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const handleMessage = (event) => {
      setMessages((current) => [event.detail, ...current].slice(0, 20));
      setToastVisible(true);
      window.setTimeout(() => setToastVisible(false), 2000);
    };
    window.addEventListener("skillswap-message", handleMessage);
    return () => window.removeEventListener("skillswap-message", handleMessage);
  }, []);

  useEffect(() => {
    if (!user) return;
    const loadNotifications = async () => {
      try {
        const { data } = await api.get("/notifications");
        setUnread(data.filter((notification) => !notification.read).length);
      } catch {
        setUnread(0);
      }
    };
    loadNotifications();
    const timer = setInterval(loadNotifications, 10000);
    return () => clearInterval(timer);
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <img src="/skillswap-logo.png" alt="SkillSwap" />
      </Link>
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/">Dashboard</Link>
            <Link to="/matches">Matches</Link>
            <Link to="/requests">Requests{unread > 0 && <span className="notification-badge">{unread}</span>}</Link>
            <Link to="/profile">Profile</Link>
            <span className="nav-user">Hi, {user.name}</span>
            <button onClick={handleLogout}>Logout</button>
            <button
              className="theme-toggle"
              type="button"
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Light mode" : "Dark mode"}
              onClick={() => setDarkMode((mode) => !mode)}
            >
              {darkMode ? "☀" : "☾"}
            </button>
          </>
        ) : null}
      </div>
      {toastVisible && messages[0] && (
        <div className={`toast-message ${messages[0].type}`} role="alert">
          {messages[0].message}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
