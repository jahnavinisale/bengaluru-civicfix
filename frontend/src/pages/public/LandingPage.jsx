import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Wrench,
  Clock,
  FilePlus2,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import { complaintService } from '../../services/complaintService';
import { useAuth } from '../../context/AuthContext';
import { getDashboardPathByRole } from '../../utils/constants';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [meta, setMeta] = useState({ categories: [], areas: [], summary: null });

  useEffect(() => {
    complaintService
      .getMetadata()
      .then((data) => setMeta(data))
      .catch(() => {});
  }, []);

  return (
    <div>
      <PublicNavbar />

      <section className="hero-section">
        <div className="container hero-grid fade-in">
          <div>
            <div className="hero-eyebrow">
              <Sparkles size={15} />
              Bengaluru Smart Civic Platform
            </div>
            <h1 className="hero-title">
              Report Civic Issues Across <span>Namma Bengaluru</span>. Track Every Fix.
            </h1>
            <p className="hero-subtitle">
              From potholes and broken streetlights to water leaks and drainage blockages,
              Bengaluru CivicFix connects citizens directly with BBMP & civic officials for
              transparent, accountable resolution.
            </p>
            <div className="hero-actions">
              {isAuthenticated && user ? (
                <Link to={getDashboardPathByRole(user.role)} className="btn btn-primary">
                  Open My Dashboard
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary">
                    Report an Issue Now
                    <ArrowRight size={17} />
                  </Link>
                  <Link
                    to="/login"
                    className="btn btn-outline"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      color: '#fff',
                      borderColor: 'rgba(255,255,255,0.28)',
                    }}
                  >
                    Portal Login
                  </Link>
                </>
              )}
              <Link to="/about" className="btn btn-outline" style={{ background: 'transparent', color: '#cbd5e1', borderColor: 'rgba(255,255,255,0.2)' }}>
                Learn How It Works
              </Link>
            </div>
          </div>

          <div className="hero-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 700, fontSize: '0.96rem' }}>Live City Civic Snapshot</span>
              <span className="badge" style={{ background: 'rgba(20,184,166,0.2)', color: '#5eead4' }}>
                Live MongoDB Data
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.72)' }}>
              Real-time platform metrics fetched directly from our Bengaluru CivicFix database.
            </p>

            <div className="live-stat-grid">
              <div className="live-stat-box">
                <div className="live-stat-num">{meta.summary?.totalComplaints ?? '—'}</div>
                <div className="live-stat-label">Total Issues Reported</div>
              </div>
              <div className="live-stat-box">
                <div className="live-stat-num">{meta.summary?.resolvedComplaints ?? '—'}</div>
                <div className="live-stat-label">Issues Resolved</div>
              </div>
              <div className="live-stat-box">
                <div className="live-stat-num">{meta.summary?.totalOfficials ?? '—'}</div>
                <div className="live-stat-label">Active Officials</div>
              </div>
              <div className="live-stat-box">
                <div className="live-stat-num">{meta.summary?.areasCovered ?? 15}</div>
                <div className="live-stat-label">Bengaluru Wards/Areas</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-tag">3-Step Resolution Workflow</div>
            <h2 className="section-title">Transparent Civic Accountability</h2>
            <p style={{ color: 'var(--slate-500)' }}>
              Every complaint passes through a verified digital workflow from submission to resolution.
            </p>
          </div>

          <div className="grid-3">
            <div className="feature-card">
              <div className="icon-pill">
                <FilePlus2 size={22} />
              </div>
              <h3 style={{ color: 'var(--navy-900)', marginBottom: 8 }}>1. Citizen Reports Issue</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
                Select the issue category, enter your Bengaluru area and street landmark, attach a
                photo, and submit in under a minute.
              </p>
            </div>

            <div className="feature-card">
              <div className="icon-pill">
                <UserCheck size={22} />
              </div>
              <h3 style={{ color: 'var(--navy-900)', marginBottom: 8 }}>2. Admin Assigns Official</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
                Administrators review incoming reports, monitor ward workloads, and dispatch the right
                department engineer or field official.
              </p>
            </div>

            <div className="feature-card">
              <div className="icon-pill">
                <CheckCircle2 size={22} />
              </div>
              <h3 style={{ color: 'var(--navy-900)', marginBottom: 8 }}>3. Tracked to Resolution</h3>
              <p style={{ color: 'var(--slate-600)', fontSize: '0.92rem' }}>
                Officials post field updates and resolution comments while citizens watch live status
                history transitions from Pending to Resolved.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--white)', borderTop: '1px solid var(--slate-200)', borderBottom: '1px solid var(--slate-200)' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Civic Categories</div>
            <h2 className="section-title">Problems You Can Report</h2>
            <p style={{ color: 'var(--slate-500)' }}>
              Categories managed dynamically in MongoDB by system administrators.
            </p>
          </div>

          <div className="grid-3">
            {meta.categories.map((cat) => (
              <div key={cat._id} className="feature-card" style={{ background: 'var(--slate-50)' }}>
                <div className="icon-pill">
                  <Wrench size={20} />
                </div>
                <h3 style={{ color: 'var(--navy-900)', fontSize: '1.03rem', marginBottom: 6 }}>
                  {cat.name}
                </h3>
                <p style={{ color: 'var(--slate-600)', fontSize: '0.89rem' }}>
                  {cat.description || 'Report issues in this category across Bengaluru wards.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="card" style={{ background: 'linear-gradient(135deg, var(--navy-900), var(--navy-800))', color: '#fff', padding: '36px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--teal-500)', fontWeight: 700, fontSize: '0.85rem', marginBottom: 6 }}>
                <MapPin size={16} />
                15+ Major Bengaluru Neighbourhoods Covered
              </div>
              <h2 style={{ fontSize: '1.6rem', marginBottom: 6 }}>Ready to make your ward cleaner and safer?</h2>
              <p style={{ color: 'rgba(255,255,255,0.78)', maxWidth: 580 }}>
                Create a free citizen account to report civic issues, upload photos, and track official
                responses in real time.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">
                Create Citizen Account
              </Link>
              <Link to="/login" className="btn btn-outline" style={{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,0.35)' }}>
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="public-footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontWeight: 700 }}>
            <ShieldCheck size={18} color="#14b8a6" />
            Bengaluru CivicFix
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={14} /> 24/7 Online Civic Portal
            </span>
            <Link to="/about" style={{ color: '#5eead4' }}>
              About & Architecture
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
