function TaskFilters({ filters, onChange, onReset }) {
  const handleChange = (e) => onChange({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="filters">
      <input
        type="search"
        name="search"
        className="filter-search"
        placeholder="Search title or description..."
        value={filters.search}
        onChange={handleChange}
        maxLength={100}
      />
      <select name="status" value={filters.status} onChange={handleChange} aria-label="Filter by status">
        <option value="">All statuses</option>
        <option value="pending">Pending</option>
        <option value="in_progress">In Progress</option>
        <option value="completed">Completed</option>
      </select>
      <select name="priority" value={filters.priority} onChange={handleChange} aria-label="Filter by priority">
        <option value="">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <select name="sortBy" value={filters.sortBy} onChange={handleChange} aria-label="Sort by">
        <option value="created_at">Newest first</option>
        <option value="due_date">Due date</option>
        <option value="priority">Priority</option>
        <option value="title">Title</option>
      </select>
      <button className="btn btn-outline" onClick={onReset}>
        Clear
      </button>
    </div>
  );
}

export default TaskFilters;
