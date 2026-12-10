import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Wrench, CheckCircle2, PlusCircle, Eye } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/constants';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      complaintService.getStats(),
      complaintService.getComplaints({ limit: 5 }),
    ])
      .then(([statsRes, listRes]) => {
        setStats(statsRes.stats);
        setRecent(listRes.complaints || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading your dashboard..." />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            Welcome, {user?.name}
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.92rem' }}>
            Track your civic complaints and official responses across Bengaluru.
          </p>
        </div>
        <Link to="/citizen/submit" className="btn btn-primary">
          <PlusCircle size={17} /> Submit New Complaint
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-4">
        <StatCard label="Total Submitted" value={stats?.totalComplaints ?? 0} icon={FileText} accent="#0f2942" />
        <StatCard label="Pending Review" value={stats?.pendingComplaints ?? 0} icon={Clock} accent="#d97706" />
        <StatCard label="In Progress" value={stats?.inProgressComplaints ?? 0} icon={Wrench} accent="#4338ca" />
        <StatCard label="Resolved" value={stats?.resolvedComplaints ?? 0} icon={CheckCircle2} accent="#059669" />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Complaints</h2>
          <Link to="/citizen/complaints" className="btn btn-outline btn-sm">
            View All Complaints
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="No complaints submitted yet"
            message="Spot a pothole, broken streetlight, or water leak? Report it to get it fixed."
            action={
              <Link to="/citizen/submit" className="btn btn-primary btn-sm">
                <PlusCircle size={15} /> Submit First Complaint
              </Link>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{c.title}</td>
                    <td>{c.category}</td>
                    <td>{c.area}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      <Link to={`/citizen/complaints/${c._id}`} className="btn btn-outline btn-sm">
                        <Eye size={14} /> Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
