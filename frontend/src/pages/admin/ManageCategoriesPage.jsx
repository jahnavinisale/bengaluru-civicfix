import { useEffect, useState } from 'react';
import { PlusCircle, Trash2, Check, Ban } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../context/ToastContext';
import Spinner from '../../components/Spinner';

export default function ManageCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await adminService.getCategories();
      setCategories(data.categories || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast('Category name must be at least 2 characters.', 'error');
      return;
    }
    setCreating(true);
    try {
      await adminService.createCategory({ name: name.trim(), description: description.trim() });
      showToast('Category added!', 'success');
      setName('');
      setDescription('');
      loadCategories();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (cat) => {
    try {
      await adminService.updateCategory(cat._id, { isActive: !cat.isActive });
      showToast(`Category "${cat.name}" updated.`, 'success');
      loadCategories();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await adminService.deleteCategory(cat._id);
      showToast('Category deleted.', 'success');
      loadCategories();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: '1.45rem', color: 'var(--navy-900)', fontWeight: 800 }}>
          Manage Complaint Categories
        </h1>
        <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>
          Add, activate/disable, or remove civic issue categories available to citizens.
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>Add New Category</h2>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Category Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Lake & Stormwater Pollution"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                placeholder="Short description shown on the public portal..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={creating}>
              <PlusCircle size={16} />
              {creating ? 'Adding...' : 'Add Category'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>Existing Categories ({categories.length})</h2>
          {loading ? (
            <Spinner text="Loading categories..." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  style={{
                    border: '1px solid var(--slate-200)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 14,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ color: 'var(--navy-900)' }}>{cat.name}</strong>
                      <span className={`badge ${cat.isActive ? 'badge-resolved' : 'badge-rejected'}`}>
                        {cat.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--slate-500)', marginTop: 4 }}>
                      {cat.description || 'No description'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => toggleActive(cat)}
                      title={cat.isActive ? 'Hide category' : 'Activate category'}
                    >
                      {cat.isActive ? <Ban size={14} /> : <Check size={14} />}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(cat)}
                      title="Delete category"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
