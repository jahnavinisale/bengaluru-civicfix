import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Edit3, Trash2, PlusCircle } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../context/ToastContext';
import ComplaintFilters from '../../components/ComplaintFilters';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/constants';

const INITIAL_FILTERS = {
  search: '',
  category: 'All',
  area: 'All',
  status: 'All',
};

export default function MyComplaintsPage() {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [meta, setMeta] = useState({ categories: [], areas: [], statuses: [] });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await complaintService.getComplaints(filters);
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
      .then((data) => setMeta(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Withdraw this pending complaint permanently?')) return;
    try {
      await complaintService.deleteComplaint(id);
      showToast('Complaint withdrawn successfully.', 'success');
      fetchComplaints();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            My Complaints
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            View status updates, edit pending issues, or withdraw complaints before assignment.
          </p>
        </div>
        <Link to="/citizen/submit" className="btn btn-primary">
          <PlusCircle size={17} /> Report Issue
        </Link>
      </div>

      <div className="card">
        <ComplaintFilters
          filters={filters}
          onChange={handleFilterChange}
          onReset={() => setFilters(INITIAL_FILTERS)}
          categories={meta.categories}
          areas={meta.areas}
          statuses={meta.statuses}
        />

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <Spinner text="Loading your complaints..." />
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No matching complaints"
            message="No complaints matched your filters, or you haven't submitted any yet."
            action={
              <Link to="/citizen/submit" className="btn btn-primary btn-sm">
                Submit a Complaint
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
                  <th>Assigned Official</th>
                  <th>Submitted</th>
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
                    <td>{c.assignedOfficialId?.name || 'Unassigned'}</td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/citizen/complaints/${c._id}`} className="btn btn-outline btn-sm">
                          <Eye size={14} /> View
                        </Link>
                        {c.status === 'Pending' && (
                          <>
                            <Link
                              to={`/citizen/complaints/${c._id}/edit`}
                              className="btn btn-navy btn-sm"
                            >
                              <Edit3 size={14} /> Edit
                            </Link>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(c._id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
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
