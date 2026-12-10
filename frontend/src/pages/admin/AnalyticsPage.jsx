import { useEffect, useState } from 'react';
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
import { Download, TrendingUp, CheckCircle2, Clock } from 'lucide-react';
import { adminService } from '../../services/adminService';
import StatCard from '../../components/StatCard';
import Spinner from '../../components/Spinner';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function AnalyticsPage() {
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

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total Citizens', data.overview.totalCitizens],
      ['Total Officials', data.overview.totalOfficials],
      ['Total Complaints', data.overview.totalComplaints],
      ['Pending', data.overview.pendingComplaints],
      ['Assigned', data.overview.assignedComplaints],
      ['In Progress', data.overview.inProgressComplaints],
      ['Resolved', data.overview.resolvedComplaints],
      ['Rejected', data.overview.rejectedComplaints],
      [],
      ['Category', 'Count'],
      ...(data.categoryBreakdown || []).map((c) => [c.category, c.count]),
      [],
      ['Bengaluru Area', 'Count'],
      ...(data.areaBreakdown || []).map((a) => [a.area, a.count]),
    ];

    const csv = rows.map((r) => r.map((v) => `"${v ?? ''}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bengaluru-civicfix-analytics.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <Spinner text="Generating civic analytics..." />;
  if (error) return <div className="alert alert-error">{error}</div>;

  const ov = data?.overview || {};
  const resolutionRate =
    ov.totalComplaints > 0
      ? Math.round((ov.resolvedComplaints / ov.totalComplaints) * 100)
      : 0;

  const areaChartData = {
    labels: (data?.areaBreakdown || []).map((a) => a.area),
    datasets: [
      {
        label: 'Complaints by Area',
        data: (data?.areaBreakdown || []).map((a) => a.count),
        backgroundColor: '#0f2942',
        borderRadius: 6,
      },
    ],
  };

  const categoryChartData = {
    labels: (data?.categoryBreakdown || []).map((c) => c.category),
    datasets: [
      {
        label: 'Complaints by Category',
        data: (data?.categoryBreakdown || []).map((c) => c.count),
        backgroundColor: '#0d9488',
        borderRadius: 6,
      },
    ],
  };

  const statusChartData = {
    labels: (data?.statusBreakdown || []).map((s) => s.status),
    datasets: [
      {
        data: (data?.statusBreakdown || []).map((s) => s.count),
        backgroundColor: ['#f59e0b', '#3b82f6', '#6366f1', '#10b981', '#ef4444'],
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            Bengaluru Civic Analytics
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            Real-time breakdown by category, ward/area hotspot, and resolution rate.
          </p>
        </div>
        <button type="button" className="btn btn-navy" onClick={exportCsv}>
          <Download size={16} /> Export CSV Report
        </button>
      </div>

      <div className="grid-3">
        <StatCard label="Resolution Rate" value={`${resolutionRate}%`} icon={TrendingUp} accent="#0d9488" />
        <StatCard label="Total Resolved" value={ov.resolvedComplaints} icon={CheckCircle2} accent="#059669" />
        <StatCard label="Open / Active Issues" value={ov.pendingComplaints + ov.assignedComplaints + ov.inProgressComplaints} icon={Clock} accent="#d97706" />
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>Top Bengaluru Area Hotspots</h2>
          <div style={{ height: 280 }}>
            <Bar
              data={areaChartData}
              options={{
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } },
              }}
            />
          </div>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>Status Breakdown</h2>
          <div style={{ height: 280, display: 'flex', justifyContent: 'center' }}>
            <Doughnut
              data={statusChartData}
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
        <h2 className="card-title" style={{ marginBottom: 14 }}>Category-Wise Volume</h2>
        <div style={{ height: 260 }}>
          <Bar
            data={categoryChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
            }}
          />
        </div>
      </div>
    </div>
  );
}
