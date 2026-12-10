import { useEffect, useState } from 'react';
import { Save, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { complaintService } from '../../services/complaintService';
import { formatDate } from '../../utils/constants';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    area: user?.area || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    complaintService
      .getMetadata()
      .then((data) => setAreas(data.areas || []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!/^[0-9+\-\s]{8,15}$/.test(form.phone.trim())) {
      setError('Please enter a valid 8-15 digit phone number.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        area: form.area,
      });
      showToast('Profile updated successfully!', 'success');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800, marginBottom: 6 }}>
        My Citizen Profile
      </h1>
      <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginBottom: 20 }}>
        Keep your contact number and Bengaluru neighbourhood up to date.
      </p>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 16, marginBottom: 18, borderBottom: '1px solid var(--slate-100)' }}>
          <div className="icon-pill" style={{ marginBottom: 0 }}>
            <UserCheck size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{user?.email}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>
              Role: <strong style={{ textTransform: 'capitalize' }}>{user?.role}</strong> • Member since{' '}
              {formatDate(user?.createdAt)}
            </div>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="p-name">Full Name</label>
            <input
              id="p-name"
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-phone">Phone Number</label>
            <input
              id="p-phone"
              type="tel"
              className="form-control"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="p-area">Bengaluru Neighbourhood</label>
            <select
              id="p-area"
              className="form-control"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
            >
              <option value="">Select area</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
