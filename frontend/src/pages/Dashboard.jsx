// Main task management screen
import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import TaskForm from '../components/TaskForm';
import TaskFilters from '../components/TaskFilters';
import TaskItem from '../components/TaskItem';
import * as taskApi from '../services/taskApi';
import { getErrorMessage } from '../services/axios';

const DEFAULT_FILTERS = { search: '', status: '', priority: '', sortBy: 'created_at' };

// Sensible order for each sort option
const SORT_ORDER = { created_at: 'desc', due_date: 'asc', priority: 'desc', title: 'asc' };

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Wait until the user stops typing before searching
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search.trim()), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadTasks = useCallback(async () => {
    try {
      const data = await taskApi.getTasks({
        search: debouncedSearch,
        status: filters.status,
        priority: filters.priority,
        sortBy: filters.sortBy,
        order: SORT_ORDER[filters.sortBy],
      });
      setTasks(data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.status, filters.priority, filters.sortBy]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Hide success messages after a few seconds
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  const handleCreate = async (data) => {
    try {
      await taskApi.createTask(data);
      setMessage('Task added');
      await loadTasks();
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    }
  };

  const handleUpdate = async (id, data) => {
    try {
      await taskApi.updateTask(id, data);
      setMessage('Task updated');
      await loadTasks();
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await taskApi.deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      setMessage('Task deleted');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const hasFilters = filters.search || filters.status || filters.priority;
  const completed = tasks.filter((t) => t.status === 'completed').length;

  return (
    <>
      <Navbar />
      <main className="container">
        <section className="card">
          <h2 className="section-title">Add a new task</h2>
          <TaskForm onSubmit={handleCreate} />
        </section>

        <section className="card">
          <div className="list-header">
            <h2 className="section-title">My tasks</h2>
            <span className="task-count">
              {completed} of {tasks.length} completed
            </span>
          </div>

          <TaskFilters filters={filters} onChange={setFilters} onReset={() => setFilters(DEFAULT_FILTERS)} />

          {error && (
            <div className="alert alert-error">
              {error}
              <button className="alert-close" onClick={() => setError('')} aria-label="Dismiss">
                ×
              </button>
            </div>
          )}
          {message && <div className="alert alert-success">{message}</div>}

          {loading ? (
            <p className="center-message">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="center-message">
              {hasFilters ? 'No tasks match your filters.' : 'No tasks yet. Add your first task above!'}
            </p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <TaskItem key={task.id} task={task} onUpdate={handleUpdate} onDelete={handleDelete} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}

export default Dashboard;
