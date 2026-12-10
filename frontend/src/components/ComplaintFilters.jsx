import { Search, RotateCcw } from 'lucide-react';

export default function ComplaintFilters({
  filters,
  onChange,
  onReset,
  categories = [],
  areas = [],
  statuses = [],
}) {
  return (
    <div className="filters-bar">
      <div style={{ position: 'relative' }}>
        <Search
          size={16}
          style={{
            position: 'absolute',
            left: 11,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--slate-500)',
          }}
        />
        <input
          type="text"
          className="form-control"
          style={{ paddingLeft: 34 }}
          placeholder="Search title, area, location..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
        />
      </div>

      <select
        className="form-control"
        value={filters.category}
        onChange={(e) => onChange('category', e.target.value)}
      >
        <option value="All">All Categories</option>
        {categories.map((cat) => (
          <option key={cat._id || cat.name} value={cat.name}>
            {cat.name}
          </option>
        ))}
      </select>

      <select
        className="form-control"
        value={filters.area}
        onChange={(e) => onChange('area', e.target.value)}
      >
        <option value="All">All Bengaluru Areas</option>
        {areas.map((area) => (
          <option key={area} value={area}>
            {area}
          </option>
        ))}
      </select>

      <select
        className="form-control"
        value={filters.status}
        onChange={(e) => onChange('status', e.target.value)}
      >
        <option value="All">All Statuses</option>
        {statuses.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <button type="button" className="btn btn-outline" onClick={onReset}>
        <RotateCcw size={15} />
        Reset
      </button>
    </div>
  );
}
