import { useEffect, useState, useCallback } from 'react';
import { Search, UserCheck, UserX, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/constants';

export default function ManageCitizensPage() {
  const { showToast } = useToast();
  const [citizens, setCitizens] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCitizens = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getUsers({ role: 'citizen', search });
      setCitizens(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadCitizens();
  }, [loadCitizens]);

  const toggleStatus = async (user) => {
    try {
      await adminService.updateUser(user._id, { isActive: !user.isActive });
      showToast(
        `${user.name} ${!user.isActive ? 'activated' : 'deactivated'}.`,
        'success'
      );
      loadCitizens();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete citizen account "${user.name}"?`)) return;
    try {
      await adminService.deleteUser(user._id);
      showToast('Citizen removed.', 'success');
      loadCitizens();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
          Manage Registered Citizens
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
          View Bengaluru citizens, search accounts, and manage account active status.
        </p>
      </div>

      <div className="card">
        <div style={{ position: 'relative', maxWidth: 360, marginBottom: 16 }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-500)' }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: 34 }}
            placeholder="Search citizen name, email, area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <Spinner text="Loading citizens..." />
        ) : citizens.length === 0 ? (
          <EmptyState title="No citizens found" message="No citizen accounts match your search." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {citizens.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>{u.area || '—'}</td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-resolved' : 'badge-rejected'}`}>
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${u.isActive ? 'btn-outline' : 'btn-primary'}`}
                          onClick={() => toggleStatus(u)}
                        >
                          {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(u)}
                          aria-label="Delete citizen"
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
