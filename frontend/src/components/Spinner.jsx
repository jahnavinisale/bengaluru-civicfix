export default function Spinner({ text = 'Loading data...' }) {
  return (
    <div className="spinner-wrap" role="status">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
}
