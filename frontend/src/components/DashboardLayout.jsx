import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  PlusCircle,
  FileText,
  User,
  ClipboardCheck,
  RefreshCw,
  Users,
  UserCheck,
  UserPlus,
  Tags,
  BarChart3,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ROLE_MENUS = {
  citizen: [
    { to: '/citizen/dashboard', label: 'Citizen Dashboard', icon: LayoutDashboard },
    { to: '/citizen/submit', label: 'Submit Complaint', icon: PlusCircle },
    { to: '/citizen/complaints', label: 'My Complaints', icon: FileText },
    { to: '/citizen/profile', label: 'My Profile', icon: User },
  ],
  official: [
    { to: '/official/dashboard', label: 'Official Dashboard', icon: LayoutDashboard },
    { to: '/official/complaints', label: 'Assigned Complaints', icon: ClipboardCheck },
    { to: '/official/update-status', label: 'Update Status', icon: RefreshCw },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/complaints', label: 'All Complaints', icon: FileText },
    { to: '/admin/assign', label: 'Assign Complaints', icon: UserPlus },
    { to: '/admin/citizens', label: 'Manage Citizens', icon: Users },
    { to: '/admin/officials', label: 'Manage Officials', icon: UserCheck },
    { to: '/admin/categories', label: 'Manage Categories', icon: Tags },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  ],
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const navItems = ROLE_MENUS[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    showToast('Logged out successfully.', 'info');
    navigate('/login');
  };

  return (
    <div className="dashboard-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/" className="brand-logo" style={{ fontSize: '1.05rem' }}>
            <span className="brand-mark" style={{ width: 34, height: 34 }}>
              <ShieldCheck size={19} />
            </span>
            <span>
              Civic<span style={{ color: 'var(--teal-500)' }}>Fix</span>
            </span>
          </Link>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-user">
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>
            {user?.name}
          </div>
          <div
            style={{
              fontSize: '0.78rem',
              color: 'rgba(255,255,255,0.68)',
              marginBottom: 8,
              wordBreak: 'break-all',
            }}
          >
            {user?.email}
          </div>
          <span className="badge badge-role">{user?.role} Portal</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Link to="/" className="sidebar-link" onClick={() => setSidebarOpen(false)}>
            <Home size={18} />
            <span>Public Home</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-link"
            style={{
              background: 'rgba(220, 38, 38, 0.14)',
              border: 'none',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
              color: '#fecaca',
            }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.98rem' }}>
                Bengaluru CivicFix
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                Smart Civic Complaint & Resolution System
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {user?.area && (
              <span
                className="badge"
                style={{ background: 'var(--navy-100)', color: 'var(--navy-900)' }}
              >
                {user.area}
              </span>
            )}
            <span className="badge badge-assigned" style={{ textTransform: 'capitalize' }}>
              {user?.role}
            </span>
          </div>
        </header>

        <main className="dashboard-content fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
