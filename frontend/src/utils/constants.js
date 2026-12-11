const DEPLOYED_BACKEND_URL = 'https://bengaluru-civicfix-w1qn.vercel.app';

/**
 * Normalize a backend URL by trimming whitespace, trailing slashes,
 * and any trailing /api segment so we never produce double /api/api paths.
 */
function normalizeBackendOrigin(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return DEPLOYED_BACKEND_URL;
  }
  const cleaned = rawUrl.trim().replace(/\/+$/, '').replace(/\/api$/i, '');
  return cleaned || DEPLOYED_BACKEND_URL;
}

const configuredApiUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  DEPLOYED_BACKEND_URL;

export const UPLOADS_BASE_URL = normalizeBackendOrigin(
  import.meta.env.VITE_UPLOADS_BASE_URL || configuredApiUrl
);

export const API_BASE_URL = `${normalizeBackendOrigin(configuredApiUrl)}/api`;

export function resolveImageUrl(imagePath) {
  if (!imagePath) return null;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${UPLOADS_BASE_URL}${imagePath}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getDashboardPathByRole(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'official') return '/official/dashboard';
  return '/citizen/dashboard';
}

export const STATUS_BADGE_MAP = {
  Pending: 'badge-pending',
  Assigned: 'badge-assigned',
  'In Progress': 'badge-in-progress',
  Resolved: 'badge-resolved',
  Rejected: 'badge-rejected',
};
