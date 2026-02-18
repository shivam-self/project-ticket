import "./Filters.css";

const CATEGORY_OPTIONS = ["billing", "technical", "account", "general"];
const PRIORITY_OPTIONS = ["low", "medium", "high", "critical"];
const STATUS_OPTIONS = ["open", "in_progress", "resolved", "closed"];

function Filters({ filters, onChange }) {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="filters-bar">
      <input
        type="text"
        className="search-input"
        placeholder="Search tickets..."
        value={filters.search || ""}
        onChange={(e) => handleChange("search", e.target.value)}
      />

      <select
        value={filters.category || ""}
        onChange={(e) => handleChange("category", e.target.value)}
      >
        <option value="">All Categories</option>
        {CATEGORY_OPTIONS.map((c) => (
          <option key={c} value={c}>
            {c.charAt(0).toUpperCase() + c.slice(1)}
          </option>
        ))}
      </select>

      <select
        value={filters.priority || ""}
        onChange={(e) => handleChange("priority", e.target.value)}
      >
        <option value="">All Priorities</option>
        {PRIORITY_OPTIONS.map((p) => (
          <option key={p} value={p}>
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </option>
        ))}
      </select>

      <select
        value={filters.status || ""}
        onChange={(e) => handleChange("status", e.target.value)}
      >
        <option value="">All Statuses</option>
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {s === "in_progress" ? "In Progress" : s.charAt(0).toUpperCase() + s.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Filters;
