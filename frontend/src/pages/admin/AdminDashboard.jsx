import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  FileText,
  Clock,
  CheckCircle2,
  Eye,
  UserPlus,
  Wrench,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { adminService } from '../../services/adminService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import { formatDate } from '../../utils/constants';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminService
      .getDashboard()
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner text="Loading admin overview..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const ov = data?.overview || {};
  const categoryData = {
    labels: (data?.categoryBreakdown || []).map((c) => c.category),
    datasets: [
      {
        label: 'Complaints',
        data: (data?.categoryBreakdown || []).map((c) => c.count),
        backgroundColor: '#0d9488',
        borderRadius: 6,
      },
    ],
  };

  const statusData = {
    labels: (data?.statusBreakdown || []).map((s) => s.status),
    datasets: [
      {
        data: (data?.statusBreakdown || []).map((s) => s.count),
        backgroundColor: ['#f59e0b', '#3b82f6', '#6366f1', '#10b981', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            Admin Command Dashboard
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            Live Bengaluru CivicFix system metrics powered by MongoDB Atlas aggregations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/admin/assign" className="btn btn-primary btn-sm">
            <UserPlus size={15} /> Assign Complaints
          </Link>
          <Link to="/admin/officials" className="btn btn-navy btn-sm">
            <UserCheck size={15} /> Manage Officials
          </Link>
        </div>
      </div>

      <div className="grid-3">
        <StatCard label="Total Citizens" value={ov.totalCitizens} icon={Users} accent="#0f2942" />
        <StatCard label="Total Officials" value={ov.totalOfficials} icon={UserCheck} accent="#0d9488" />
        <StatCard label="Total Complaints" value={ov.totalComplaints} icon={FileText} accent="#1e4b75" />
        <StatCard label="Pending Review" value={ov.pendingComplaints} icon={Clock} accent="#d97706" />
        <StatCard label="In Progress" value={ov.inProgressComplaints} icon={Wrench} accent="#4338ca" />
        <StatCard label="Resolved" value={ov.resolvedComplaints} icon={CheckCircle2} accent="#059669" />
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>Complaints by Category</h2>
          <div style={{ height: 270 }}>
            <Bar
              data={categoryData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
              }}
            />
          </div>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>Complaint Status Distribution</h2>
          <div style={{ height: 270, display: 'flex', justifyContent: 'center' }}>
            <Doughnut
              data={statusData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recent Complaints</h2>
          <Link to="/admin/complaints" className="btn btn-outline btn-sm">
            View All Complaints
          </Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Citizen</th>
                <th>Area</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentComplaints || []).map((c) => (
                <tr key={c._id}>
                  <td style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{c.title}</td>
                  <td>{c.citizenId?.name || '—'}</td>
                  <td>{c.area}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>{c.assignedOfficialId?.name || 'Unassigned'}</td>
                  <td>{formatDate(c.createdAt)}</td>
                  <td>
                    <Link to={`/admin/complaints/${c._id}`} className="btn btn-outline btn-sm">
                      <Eye size={14} /> View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
