import {
  Home,
  Clock,
  Pin,
  Users,
  Settings,
  ChevronDown,
  ChevronUp,
  Menu,
  Cog,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

interface SidebarProps {
  activeTab: "role" | "process";
  onTabChange: (tab: "role" | "process") => void;
  userName?: string;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const [recentExpanded, setRecentExpanded] = useState(false);
  const [pinnedExpanded, setPinnedExpanded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleTabClick = (tab: "role" | "process") => {
    onTabChange(tab);
    // If not on home page, navigate there
    if (location.pathname !== "/") {
      navigate("/");
    }
  };

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        <button
          className="sidebar-toggle"
          onClick={() => setCollapsed(!collapsed)}
        >
          <Menu size={20} />
        </button>
        {!collapsed && (
          <div className="sidebar-brand">
            <div className="brand-icon">📊</div>
            <div className="brand-text">
              <span className="brand-title">ERP Agent Prompt Library</span>
              <span className="brand-subtitle">
                For Dynamics 365 Finance and Operations
              </span>
            </div>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        <Link to="/" className="nav-item active">
          <Home size={18} />
          {!collapsed && <span>Home</span>}
        </Link>

        <div className="nav-group">
          <button
            className="nav-item expandable"
            onClick={() => setRecentExpanded(!recentExpanded)}
          >
            <Clock size={18} />
            {!collapsed && (
              <>
                <span>Recent</span>
                {recentExpanded ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </>
            )}
          </button>
          {recentExpanded && !collapsed && (
            <div className="nav-submenu">
              <span className="submenu-empty">No recent items</span>
            </div>
          )}
        </div>

        <div className="nav-group">
          <button
            className="nav-item expandable"
            onClick={() => setPinnedExpanded(!pinnedExpanded)}
          >
            <Pin size={18} />
            {!collapsed && (
              <>
                <span>Pinned</span>
                {pinnedExpanded ? (
                  <ChevronUp size={16} />
                ) : (
                  <ChevronDown size={16} />
                )}
              </>
            )}
          </button>
          {pinnedExpanded && !collapsed && (
            <div className="nav-submenu">
              <span className="submenu-empty">No pinned items</span>
            </div>
          )}
        </div>

        {!collapsed && (
          <>
            <div className="nav-section-title">HOME</div>
            <Link to="/configuration" className="nav-item">
              <Cog size={18} />
              <span>Configuration</span>
            </Link>
          </>
        )}

        <button
          className={`nav-item tab-button ${
            activeTab === "role" ? "active" : ""
          }`}
          onClick={() => handleTabClick("role")}
        >
          <Users size={18} />
          {!collapsed && <span>By Role</span>}
        </button>

        <button
          className={`nav-item tab-button ${
            activeTab === "process" ? "active" : ""
          }`}
          onClick={() => handleTabClick("process")}
        >
          <Settings size={18} />
          {!collapsed && <span>By Process</span>}
        </button>
      </nav>
    </aside>
  );
}
