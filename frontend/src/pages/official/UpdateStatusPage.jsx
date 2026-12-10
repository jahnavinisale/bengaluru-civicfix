import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

const OFFICIAL_STATUSES = ['Assigned', 'In Progress', 'Resolved', 'Rejected'];

export default function UpdateStatusPage() {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [selectedId, setSelectedId] = useState(initialId);
  const [status, setStatus] = useState('In Progress');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    complaintService
      .getComplaints({ limit: 50 })
      .then((data) => {
        const list = data.complaints || [];
        setComplaints(list);
        const target = list.find((c) => c._id === initialId) || list[0];
        if (target) {
          setSelectedId(target._id);
          setStatus(target.status === 'Pending' ? 'In Progress' : target.status);
          setComment(target.officialComment || '');
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [initialId]);

  const handleSelectComplaint = (id) => {
    setSelectedId(id);
    const found = complaints.find((c) => c._id === id);
    if (found) {
      setStatus(found.status === 'Pending' ? 'In Progress' : found.status);
      setComment(found.officialComment || '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!selectedId) {
      setError('Please select a complaint to update.');
      return;
    }
    if ((status === 'Resolved' || status === 'Rejected') && comment.trim().length < 5) {
      setError('Please enter a clear resolution/action comment (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await complaintService.updateStatus(selectedId, {
        status,
        officialComment: comment.trim(),
      });
      showToast(`Complaint marked as ${status}.`, 'success');
      navigate(`/official/complaints/${selectedId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner text="Loading assigned tasks..." />;

  if (complaints.length === 0) {
    return (
      <EmptyState
        title="No assigned complaints to update"
        message="You currently have no complaints assigned to your account."
      />
    );
  }

  const selected = complaints.find((c) => c._id === selectedId);

  return (
    <div style={{ maxWidth: 700 }}>
      <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800, marginBottom: 6 }}>
        Update Complaint Status
      </h1>
      <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem', marginBottom: 20 }}>
        Record progress updates, add field inspection notes, or mark issues resolved.
      </p>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="u-complaint">Select Assigned Complaint</label>
            <select
              id="u-complaint"
              className="form-control"
              value={selectedId}
              onChange={(e) => handleSelectComplaint(e.target.value)}
            >
              {complaints.map((c) => (
                <option key={c._id} value={c._id}>
                  [{c.status}] {c.title} — {c.area}
                </option>
              ))}
            </select>
          </div>

          {selected && (
            <div className="alert alert-info" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong>{selected.title}</strong>
                <div style={{ fontSize: '0.84rem' }}>
                  {selected.location}, {selected.area} • {selected.category}
                </div>
              </div>
              <StatusBadge status={selected.status} />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="u-status">New Status</label>
            <select
              id="u-status"
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {OFFICIAL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="u-comment">Official Resolution / Progress Comment</label>
            <textarea
              id="u-comment"
              className="form-control"
              placeholder="Describe the inspection findings, crew dispatch, or work completed..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <RefreshCw size={16} />
              {submitting ? 'Updating...' : 'Save Status Update'}
            </button>
            <button
              type="button"
              className="btn btn-navy"
              disabled={submitting}
              onClick={() => {
                setStatus('Resolved');
                if (!comment.trim()) {
                  setComment('Issue inspected and resolved on site.');
                }
              }}
            >
              <CheckCircle2 size={16} /> Quick-Set Resolved
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
