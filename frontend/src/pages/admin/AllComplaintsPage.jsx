import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Trash2, UserPlus } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../context/ToastContext';
import ComplaintFilters from '../../components/ComplaintFilters';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/constants';

const INITIAL_FILTERS = { search: '', category: 'All', area: 'All', status: 'All' };

export default function AllComplaintsPage() {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [meta, setMeta] = useState({ categories: [], areas: [], statuses: [] });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getAllComplaints(filters);
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    complaintService
      .getMetadata()
      .then((d) => setMeta(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint permanently?')) return;
    try {
      await complaintService.deleteComplaint(id);
      showToast('Complaint deleted.', 'success');
      loadComplaints();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            All Civic Complaints
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            Search, filter, monitor, and manage every complaint submitted across Bengaluru.
          </p>
        </div>
        <Link to="/admin/assign" className="btn btn-primary btn-sm">
          <UserPlus size={15} /> Go to Assignment Console
        </Link>
      </div>

      <div className="card">
        <ComplaintFilters
          filters={filters}
          onChange={(k, v) => setFilters((prev) => ({ ...prev, [k]: v }))}
          onReset={() => setFilters(INITIAL_FILTERS)}
          categories={meta.categories}
          areas={meta.areas}
          statuses={meta.statuses}
        />

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <Spinner text="Loading all complaints..." />
        ) : complaints.length === 0 ? (
          <EmptyState title="No complaints found" message="No complaints matched your search criteria." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Citizen</th>
                  <th>Category</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Official</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{c.title}</td>
                    <td>{c.citizenId?.name || '—'}</td>
                    <td>{c.category}</td>
                    <td>{c.area}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{c.assignedOfficialId?.name || 'Unassigned'}</td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/admin/complaints/${c._id}`} className="btn btn-outline btn-sm">
                          <Eye size={14} /> View
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(c._id)}
                          aria-label="Delete complaint"
                        >
                          <Trash2 size={14} />
                        </button>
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
