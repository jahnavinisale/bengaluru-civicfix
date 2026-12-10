import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye, RefreshCw } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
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

export default function AssignedComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [meta, setMeta] = useState({ categories: [], areas: [], statuses: [] });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAssigned = useCallback(async () => {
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
    fetchAssigned();
  }, [fetchAssigned]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
          Assigned Complaints
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
          Filter your assigned complaints by category, Bengaluru area, or status.
        </p>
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
          <Spinner text="Loading assigned complaints..." />
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No assigned complaints match your filters"
            message="Adjust your filters or check back after an admin assigns new tasks."
          />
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
                  <th>Reported</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{c.title}</td>
                    <td>{c.citizenId?.name || 'Citizen'}</td>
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
