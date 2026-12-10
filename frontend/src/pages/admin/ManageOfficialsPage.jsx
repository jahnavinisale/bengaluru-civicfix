import { useEffect, useState } from 'react';
import { UserPlus, UserCheck, UserX, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function ManageOfficialsPage() {
  const { showToast } = useToast();
  const [officials, setOfficials] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    department: '',
    area: '',
  });

  const loadOfficials = async () => {
    setLoading(true);
    try {
      const data = await adminService.getOfficials();
      setOfficials(data.officials || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOfficials();
    complaintService
      .getMetadata()
      .then((m) => setAreas(m.areas || []))
      .catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setCreating(true);
    try {
      await adminService.createOfficial({ ...form, role: 'official' });
      showToast('Government official account created!', 'success');
      setShowModal(false);
      setForm({ name: '', email: '', password: '', phone: '', department: '', area: '' });
      loadOfficials();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (official) => {
    try {
      await adminService.updateUser(official._id, { isActive: !official.isActive });
      showToast(`${official.name} updated.`, 'success');
      loadOfficials();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            Manage Government Officials
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            Create new BBMP/BWSSB/BESCOM official accounts and monitor their active workloads.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
          <UserPlus size={17} /> Add New Official
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <Spinner text="Loading officials..." />
        ) : officials.length === 0 ? (
          <EmptyState title="No officials yet" message="Create an official account to begin assigning complaints." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Area</th>
                  <th>Contact</th>
                  <th>Workload (Total / Active / Done)</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {officials.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{o.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>{o.email}</div>
                    </td>
                    <td>{o.department || 'General Civic Dept'}</td>
                    <td>{o.area || 'All Wards'}</td>
                    <td>{o.phone}</td>
                    <td>
                      <strong>{o.workload?.totalAssigned ?? 0}</strong> total •{' '}
                      <span style={{ color: 'var(--indigo-700)' }}>{o.workload?.inProgress ?? 0} active</span> •{' '}
                      <span style={{ color: 'var(--emerald-700)' }}>{o.workload?.resolved ?? 0} resolved</span>
                    </td>
                    <td>
                      <span className={`badge ${o.isActive ? 'badge-resolved' : 'badge-rejected'}`}>
                        {o.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${o.isActive ? 'btn-outline' : 'btn-primary'}`}
                        onClick={() => toggleActive(o)}
                      >
                        {o.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                        {o.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal-box fade-in">
            <div className="card-header">
              <h2 className="card-title">Create New Official Account</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {formError && <div className="alert alert-error">{formError}</div>}

            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Official Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., BBMP Roads / BWSSB"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Ward / Area</label>
                  <select
                    className="form-control"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                  >
                    <option value="">All Wards</option>
                    {areas.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Temporary Password *</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Min 6 chars with letter + number"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating...' : 'Create Official'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
