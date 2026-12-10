import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, Clock, Wrench, CheckCircle2, Eye, RefreshCw } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/constants';

export default function OfficialDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      complaintService.getStats(),
      complaintService.getComplaints({ limit: 6 }),
    ])
      .then(([statsRes, listRes]) => {
        setStats(statsRes.stats);
        setComplaints(listRes.complaints || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading official workload..." />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            Official Portal — {user?.name}
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            {user?.department || 'Civic Resolution Unit'} • Manage and resolve your assigned Bengaluru tasks.
          </p>
        </div>
        <Link to="/official/complaints" className="btn btn-primary">
          <ClipboardCheck size={17} /> View Assigned Queue
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-4">
        <StatCard label="Assigned Complaints" value={stats?.assignedComplaints ?? 0} icon={ClipboardCheck} accent="#0f2942" />
        <StatCard label="Pending Tasks" value={stats?.pendingTasks ?? 0} icon={Clock} accent="#d97706" />
        <StatCard label="In Progress" value={stats?.inProgressTasks ?? 0} icon={Wrench} accent="#4338ca" />
        <StatCard label="Resolved Tasks" value={stats?.resolvedTasks ?? 0} icon={CheckCircle2} accent="#059669" />
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Assigned Complaints Queue</h2>
          <Link to="/official/complaints" className="btn btn-outline btn-sm">
            Filter & View All
          </Link>
        </div>

        {complaints.length === 0 ? (
          <EmptyState
            title="No complaints assigned yet"
            message="When an administrator assigns a civic issue to you, it will appear here."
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
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{c.title}</td>
                    <td>{c.category}</td>
                    <td>{c.area}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/official/complaints/${c._id}`} className="btn btn-outline btn-sm">
                          <Eye size={14} /> Details
                        </Link>
                        <Link
                          to={`/official/update-status?id=${c._id}`}
                          className="btn btn-primary btn-sm"
                        >
                          <RefreshCw size={14} /> Update
                        </Link>
                      </div>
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
