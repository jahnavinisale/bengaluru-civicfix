import { Link } from 'react-router-dom';
import { Shield, Users, Wrench, Database, Lock, BarChart3 } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';

export default function AboutPage() {
  return (
    <div>
      <PublicNavbar />
      <div className="container section fade-in">
        <div className="section-header">
          <div className="section-tag">About The Project</div>
          <h1 className="section-title">Bengaluru CivicFix – Smart Civic Complaint & Resolution System</h1>
          <p style={{ color: 'var(--slate-600)' }}>
            A full-stack MERN civic-technology platform built to streamline urban issue reporting,
            official task assignment, and transparent grievance resolution across Bengaluru.
          </p>
        </div>

        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 10 }}>Why Bengaluru CivicFix?</h2>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.94rem', marginBottom: 12 }}>
              Rapid urban growth in Bengaluru creates daily infrastructure challenges—waterlogged
              drains, potholes, uncollected waste, broken streetlights, and leaking water mains.
              Traditional phone or paper complaint channels often lack visibility, photo evidence,
              and status accountability.
            </p>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.94rem' }}>
              Bengaluru CivicFix solves this with role-based portals where citizens submit geo-tagged
              complaints with photographs, administrators dispatch department officials, and officials
              record verified progress until completion.
            </p>
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 10 }}>Three-Role System Architecture</h2>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, color: 'var(--slate-600)', fontSize: '0.93rem' }}>
              <li>
                <strong style={{ color: 'var(--navy-900)' }}>1. Citizen:</strong> Register/login,
                submit complaints with photos, edit/withdraw pending issues, and view official timeline updates.
              </li>
              <li>
                <strong style={{ color: 'var(--navy-900)' }}>2. Government Official:</strong> Filter
                assigned tasks by category/area/status, inspect photos, update progress, and mark resolved.
              </li>
              <li>
                <strong style={{ color: 'var(--navy-900)' }}>3. System Admin:</strong> Monitor live
                MongoDB analytics, manage citizens/officials/categories, and assign complaints.
              </li>
            </ul>
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: 32 }}>
          <div className="feature-card">
            <div className="icon-pill"><Lock size={20} /></div>
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>JWT & bcrypt Security</h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem' }}>
              Passwords are salted and hashed with bcryptjs, routes are protected by signed JWTs,
              and role guards block unauthorized cross-role access.
            </p>
          </div>

          <div className="feature-card">
            <div className="icon-pill"><Database size={20} /></div>
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>MongoDB Atlas Persistence</h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem' }}>
              Every complaint, status transition, user account, and dashboard chart is computed live
              from MongoDB Atlas collections and aggregations.
            </p>
          </div>

          <div className="feature-card">
            <div className="icon-pill"><BarChart3 size={20} /></div>
            <h3 style={{ color: 'var(--navy-900)', marginBottom: 6 }}>Real-Time Civic Analytics</h3>
            <p style={{ color: 'var(--slate-600)', fontSize: '0.9rem' }}>
              Interactive Chart.js visualizations display category distribution, resolution status,
              and area hotspots for data-driven municipal planning.
            </p>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="icon-pill" style={{ marginBottom: 0 }}>
              <Users size={20} />
            </div>
            <div>
              <h3 style={{ color: 'var(--navy-900)', fontSize: '1.02rem' }}>Ready to explore the portals?</h3>
              <p style={{ color: 'var(--slate-500)', fontSize: '0.88rem' }}>
                Log in as a Citizen, Official, or Admin, or register a new Citizen account.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/login" className="btn btn-navy">
              <Shield size={16} /> Portal Login
            </Link>
            <Link to="/register" className="btn btn-primary">
              <Wrench size={16} /> Register as Citizen
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
