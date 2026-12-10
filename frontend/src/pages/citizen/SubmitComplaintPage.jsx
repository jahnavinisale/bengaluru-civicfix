import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { UploadCloud, Send, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { complaintService } from '../../services/complaintService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';
import { resolveImageUrl } from '../../utils/constants';

export default function SubmitComplaintPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [complaintStatus, setComplaintStatus] = useState('Pending');

  const [form, setForm] = useState({
    title: '',
    category: '',
    area: user?.area || '',
    location: '',
    description: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const meta = await complaintService.getMetadata();
        setCategories(meta.categories || []);
        setAreas(meta.areas || []);

        if (isEdit) {
          const detail = await complaintService.getComplaintById(id);
          const c = detail.complaint;
          setComplaintStatus(c.status);
          if (c.status !== 'Pending') {
            setError(`This complaint is ${c.status}. Only Pending complaints can be edited.`);
          }
          setForm({
            title: c.title,
            category: c.category,
            area: c.area,
            location: c.location,
            description: c.description,
          });
          if (c.image) {
            setPreviewUrl(resolveImageUrl(c.image));
          }
        } else {
          setForm((prev) => ({
            ...prev,
            category: meta.categories?.[0]?.name || '',
            area: user?.area || meta.areas?.[0] || '',
          }));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id, isEdit, user?.area]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid image format. Please choose JPG, PNG, or WEBP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be 5 MB or less.');
      return;
    }

    setError('');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 5) {
      setError('Complaint title must be at least 5 characters.');
      return;
    }
    if (!form.category || !form.area || !form.location.trim()) {
      setError('Please select a category, area, and enter the street/landmark location.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    const payload = new FormData();
    payload.append('title', form.title.trim());
    payload.append('category', form.category);
    payload.append('area', form.area);
    payload.append('location', form.location.trim());
    payload.append('description', form.description.trim());
    if (imageFile) {
      payload.append('image', imageFile);
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await complaintService.updateComplaint(id, payload);
        showToast('Complaint updated successfully!', 'success');
        navigate(`/citizen/complaints/${id}`);
      } else {
        const res = await complaintService.createComplaint(payload);
        showToast('Complaint submitted successfully!', 'success');
        navigate(`/citizen/complaints/${res.complaint._id}`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner text="Loading complaint form..." />;

  return (
    <div style={{ maxWidth: 760 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={15} /> Back
        </button>
        <div>
          <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
            {isEdit ? 'Edit Pending Complaint' : 'Submit a Civic Complaint'}
          </h1>
          <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
            Provide accurate Bengaluru location details so officials can respond quickly.
          </p>
        </div>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="c-title">Complaint Title *</label>
            <input
              id="c-title"
              type="text"
              className="form-control"
              placeholder="e.g., Large pothole near Indiranagar 100ft Road"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="c-category">Issue Category *</label>
              <select
                id="c-category"
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="c-area">Bengaluru Area / Ward *</label>
              <select
                id="c-area"
                className="form-control"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                required
              >
                {areas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="c-location">Street Address / Nearest Landmark *</label>
            <input
              id="c-location"
              type="text"
              className="form-control"
              placeholder="e.g., 12th Main Junction, opposite Metro Pillar 45"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="c-desc">Detailed Description *</label>
            <textarea
              id="c-desc"
              className="form-control"
              placeholder="Describe the severity, how long it has been an issue, and any safety risks..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="c-photo">Issue Photograph (Optional, max 5MB)</label>
            <label
              htmlFor="c-photo"
              style={{
                border: '2px dashed var(--slate-300)',
                borderRadius: 'var(--radius-sm)',
                padding: 18,
                textAlign: 'center',
                cursor: 'pointer',
                background: 'var(--slate-50)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <UploadCloud size={24} color="var(--teal-600)" />
              <span style={{ fontWeight: 600, color: 'var(--navy-900)', fontSize: '0.9rem' }}>
                {imageFile ? imageFile.name : 'Click to choose JPG, PNG, or WEBP photo'}
              </span>
              <span className="form-hint">Uploading a clear photo helps officials verify faster</span>
              <input
                id="c-photo"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>

            {previewUrl && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ImageIcon size={14} /> Photo Preview
                </div>
                <img
                  src={previewUrl}
                  alt="Complaint preview"
                  style={{
                    maxWidth: '100%',
                    maxHeight: 220,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--slate-200)',
                  }}
                />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || (isEdit && complaintStatus !== 'Pending')}
            >
              <Send size={16} />
              {submitting
                ? isEdit
                  ? 'Saving Changes...'
                  : 'Submitting...'
                : isEdit
                ? 'Save Changes'
                : 'Submit Complaint'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
