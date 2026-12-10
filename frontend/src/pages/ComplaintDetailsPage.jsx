import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User as UserIcon,
  MessageSquare,
  Edit3,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { complaintService } from '../services/complaintService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import { formatDateTime, getDashboardPathByRole, resolveImageUrl } from '../utils/constants';

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    complaintService
      .getComplaintById(id)
      .then((data) => setComplaint(data.complaint))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleWithdraw = async () => {
    if (!window.confirm('Are you sure you want to withdraw this pending complaint?')) {
      return;
    }
    setDeleting(true);
    try {
      await complaintService.deleteComplaint(id);
      showToast('Complaint withdrawn successfully.', 'success');
      navigate(getDashboardPathByRole(user.role));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Spinner text="Loading complaint details..." />;

  if (error || !complaint) {
    return (
      <div className="card">
        <div className="alert alert-error">{error || 'Complaint not found.'}</div>
        <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Go Back
        </button>
      </div>
    );
  }

  const imageUrl = resolveImageUrl(complaint.image);
  const isCitizenOwnerPending =
    user?.role === 'citizen' &&
    complaint.citizenId?._id === user?._id &&
    complaint.status === 'Pending';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} /> Back
        </button>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {isCitizenOwnerPending && (
            <>
              <Link to={`/citizen/complaints/${complaint._id}/edit`} className="btn btn-navy btn-sm">
                <Edit3 size={15} /> Edit Complaint
              </Link>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleWithdraw}
                disabled={deleting}
              >
                <Trash2 size={15} /> {deleting ? 'Withdrawing...' : 'Withdraw'}
              </button>
            </>
          )}

          {user?.role === 'official' && (
            <Link
              to={`/official/update-status?id=${complaint._id}`}
              className="btn btn-primary btn-sm"
            >
              <RefreshCw size={15} /> Update Status
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link to="/admin/assign" className="btn btn-primary btn-sm">
              Assign / Manage Official
            </Link>
          )}
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
            <span className="badge" style={{ background: 'var(--navy-100)', color: 'var(--navy-900)' }}>
              {complaint.category}
            </span>
            <StatusBadge status={complaint.status} />
          </div>

          <h1 style={{ fontSize: '1.35rem', color: 'var(--navy-900)', fontWeight: 800, marginBottom: 12 }}>
            {complaint.title}
          </h1>

          <p style={{ color: 'var(--slate-600)', marginBottom: 18, whiteSpace: 'pre-line' }}>
            {complaint.description}
          </p>

          <div style={{ display: 'grid', gap: 10, fontSize: '0.9rem', color: 'var(--slate-600)', borderTop: '1px solid var(--slate-100)', paddingTop: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MapPin size={16} color="var(--teal-600)" />
              <strong>Location:</strong> {complaint.location}, {complaint.area}, Bengaluru
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={16} color="var(--teal-600)" />
              <strong>Submitted:</strong> {formatDateTime(complaint.createdAt)}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserIcon size={16} color="var(--teal-600)" />
              <strong>Citizen:</strong> {complaint.citizenId?.name} ({complaint.citizenId?.phone})
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <UserIcon size={16} color="var(--navy-900)" />
              <strong>Assigned Official:</strong>{' '}
              {complaint.assignedOfficialId
                ? `${complaint.assignedOfficialId.name} (${complaint.assignedOfficialId.department || 'Civic Dept'})`
                : 'Not assigned yet'}
            </div>
          </div>

          {complaint.officialComment && (
            <div className="alert alert-info" style={{ marginTop: 18, marginBottom: 0 }}>
              <MessageSquare size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Official Response:</strong>
                <div>{complaint.officialComment}</div>
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 12 }}>Submitted Issue Photo</h2>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={complaint.title}
                style={{
                  width: '100%',
                  maxHeight: 320,
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--slate-200)',
                }}
              />
            ) : (
              <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
                No photograph was attached to this complaint.
              </p>
            )}
          </div>

          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 16 }}>Complaint Status History</h2>
            {complaint.statusHistory?.length ? (
              <div className="timeline">
                {complaint.statusHistory.map((item, idx) => (
                  <div key={idx} className="timeline-item">
                    <span className="timeline-dot" />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <StatusBadge status={item.status} />
                      <span style={{ fontSize: '0.78rem', color: 'var(--slate-500)' }}>
                        {formatDateTime(item.changedAt)}
                      </span>
                    </div>
                    {item.comment && (
                      <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', marginTop: 4 }}>
                        {item.comment}
                      </p>
                    )}
                    {item.changedBy?.name && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--slate-500)' }}>
                        Updated by {item.changedBy.name} ({item.changedBy.role})
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>No status history recorded.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
