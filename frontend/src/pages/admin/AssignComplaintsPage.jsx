import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, Eye } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function AssignComplaintsPage() {
  const { showToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [officials, setOfficials] = useState([]);
  const [selectedOfficial, setSelectedOfficial] = useState({});
  const [assigningId, setAssigningId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [compRes, offRes] = await Promise.all([
        adminService.getAllComplaints(),
        adminService.getOfficials(),
      ]);
      const comps = compRes.complaints || [];
      const activeOfficials = (offRes.officials || []).filter((o) => o.isActive);
      setComplaints(comps);
      setOfficials(activeOfficials);

      const defaults = {};
      for (const c of comps) {
        defaults[c._id] = c.assignedOfficialId?._id || activeOfficials[0]?._id || '';
      }
      setSelectedOfficial(defaults);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssign = async (complaintId) => {
    const officialId = selectedOfficial[complaintId];
    if (!officialId) {
      showToast('Please select an active official first.', 'error');
      return;
    }

    setAssigningId(complaintId);
    try {
      await complaintService.assignOfficial(complaintId, { officialId });
      showToast('Official assigned successfully!', 'success');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAssigningId('');
    }
  };

  if (loading) return <Spinner text="Loading assignment console..." />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div>
        <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
          Assign Complaints to Officials
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
          Dispatch pending complaints or reassign active cases to available Bengaluru officials.
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {complaints.length === 0 ? (
          <EmptyState title="No complaints available" message="Submitted complaints will appear here for assignment." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Area & Category</th>
                  <th>Status</th>
                  <th>Current Official</th>
                  <th>Assign To</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{c.title}</div>
                      <Link to={`/admin/complaints/${c._id}`} style={{ fontSize: '0.78rem', color: 'var(--teal-600)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Eye size={12} /> View details
                      </Link>
                    </td>
                    <td>
                      <div>{c.area}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>{c.category}</div>
                    </td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{c.assignedOfficialId?.name || 'Unassigned'}</td>
                    <td style={{ minWidth: 210 }}>
                      <select
                        className="form-control"
                        value={selectedOfficial[c._id] || ''}
                        onChange={(e) =>
                          setSelectedOfficial((prev) => ({ ...prev, [c._id]: e.target.value }))
                        }
                      >
                        {officials.map((o) => (
                          <option key={o._id} value={o._id}>
                            {o.name} ({o.area || 'All'})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={assigningId === c._id || officials.length === 0}
                        onClick={() => handleAssign(c._id)}
                      >
                        <UserPlus size={14} />
                        {assigningId === c._id ? 'Assigning...' : 'Assign'}
                      </button>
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
