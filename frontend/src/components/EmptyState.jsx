import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'No records found',
  message = 'There is nothing to display right now.',
  action = null,
}) {
  return (
    <div
      className="card"
      style={{
        textAlign: 'center',
        padding: '44px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <div className="icon-pill" style={{ marginBottom: 4 }}>
        <Inbox size={22} />
      </div>
      <h3 style={{ color: 'var(--navy-900)', fontSize: '1.08rem' }}>{title}</h3>
      <p style={{ color: 'var(--slate-500)', maxWidth: 420, fontSize: '0.92rem' }}>
        {message}
      </p>
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}
