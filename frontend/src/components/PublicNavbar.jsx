import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldCheck, Menu, X, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathByRole } from '../utils/constants';

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <header className="public-nav">
      <div className="container public-nav-inner">
        <Link to="/" className="brand-logo" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <ShieldCheck size={21} />
          </span>
          <span>
            Bengaluru <span style={{ color: 'var(--teal-500)' }}>CivicFix</span>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`public-nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end className="nav-link-item" onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/about" className="nav-link-item" onClick={() => setOpen(false)}>
            About Project
          </NavLink>

          {isAuthenticated && user ? (
            <>
              <Link
                to={getDashboardPathByRole(user.role)}
                className="btn btn-primary btn-sm"
                onClick={() => setOpen(false)}
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link-item" onClick={() => setOpen(false)}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={() => setOpen(false)}
              >
                Citizen Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
