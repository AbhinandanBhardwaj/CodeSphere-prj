import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bookmark,
  Code2,
  LayoutDashboard,
  LogOut,
  Puzzle,
  Settings2,
  Target,
  UserRound,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/platforms', label: 'Platforms', icon: Activity },
  { to: '/problems', label: 'Problem set', icon: Puzzle },
  { to: '/progress', label: 'Progress & goals', icon: Target },
  { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/profile', label: 'My profile', icon: UserRound },
];

/**
 * Shared workspace shell (sidebar navigation, top breadcrumb bar, and footer)
 * rendered around every authenticated page via React Router's `<Outlet />`.
 */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const currentPageLabel =
    NAV_LINKS.find((link) => link.to === location.pathname)?.label || 'Workspace';
  const avatarInitial = (user?.username || 'D').slice(0, 1).toUpperCase();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate('/login');
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Code2 size={21} />
          </div>
          <span>
            code<span className="brand-accent">sphere</span>
            <sup>✳</sup>
          </span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-nav">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              {to === '/platforms' && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Zap size={16} />
            </div>
            <strong>Level up your grind</strong>
            <p>Build consistency, one problem at a time.</p>
            <button onClick={() => navigate('/problems')}>
              Explore problems <ArrowUpRight size={14} />
            </button>
          </div>

          <button className="nav-link settings-link" onClick={() => navigate('/profile')}>
            <Settings2 size={18} />
            Settings
          </button>

          <div className="user-mini">
            <div className="avatar">{avatarInitial}</div>
            <div className="user-mini-copy">
              <strong>{user?.username || 'Developer'}</strong>
              <span>{user?.email || 'Signed in'}</span>
            </div>
            <button className="icon-button" title="Sign out" onClick={handleLogout}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <span className="breadcrumb-muted">CodeSphere</span>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{currentPageLabel}</span>
          </div>

          <div className="topbar-right">
            <span className="live-indicator">
              <i /> Systems operational
            </span>
            <div className="avatar avatar-small">{avatarInitial}</div>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} CodeSphere</span>
          <span>
            Built for the long game <span className="footer-star">✳</span>
          </span>
        </footer>
      </main>
    </div>
  );
}
