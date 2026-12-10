import { STATUS_BADGE_MAP } from '../utils/constants';

export default function StatusBadge({ status }) {
  const cls = STATUS_BADGE_MAP[status] || 'badge-pending';
  return <span className={`badge ${cls}`}>{status}</span>;
}
