export default function StatCard({ label, value, icon: Icon, accent = '#0d9488' }) {
  return (
    <div className="stat-card" style={{ borderLeftColor: accent }}>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value ?? 0}</div>
      </div>
      {Icon && (
        <div
          className="icon-pill"
          style={{ marginBottom: 0, background: `${accent}18`, color: accent }}
        >
          <Icon size={21} />
        </div>
      )}
    </div>
  );
}
