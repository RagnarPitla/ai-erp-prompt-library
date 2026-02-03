import { LogIn, LogOut, ClipboardList } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { EntitySelector } from "./EntitySelector";
import { useAuth } from "../context/AuthContext";

interface TopHeaderProps {
  userName?: string;
}

export function TopHeader({ userName = "Ragnar Pitla" }: TopHeaderProps) {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout, isLoading } = useAuth();

  // Use authenticated user's name if available
  const displayName = isAuthenticated && user?.fullName ? user.fullName : userName;
  const displayInitials = displayName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const handleAuthClick = async () => {
    if (isAuthenticated) {
      await logout();
    } else {
      navigate("/login");
    }
  };

  return (
    <header className="top-header">
      <div className="header-spacer"></div>
      <div className="header-actions">
        <EntitySelector />
        {isAuthenticated ? (
          <div className="user-info authenticated">
            <div className="user-avatar">{displayInitials}</div>
            <span className="user-name">{displayName}</span>
            <button
              className="header-icon-btn logout-btn"
              onClick={handleAuthClick}
              title="Sign out"
              disabled={isLoading}
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button
            className="header-login-btn"
            onClick={handleAuthClick}
            disabled={isLoading}
          >
            <LogIn size={16} />
            Sign in
          </button>
        )}
        <button
          className="header-icon-btn"
          onClick={() => navigate("/todo")}
          title="Setup Checklist"
        >
          <ClipboardList size={18} />
        </button>
      </div>
    </header>
  );
}
