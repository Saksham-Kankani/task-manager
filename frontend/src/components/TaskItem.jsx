import { useState } from 'react';
import TaskForm from './TaskForm';

const STATUS_LABELS = { pending: 'Pending', in_progress: 'In Progress', completed: 'Completed' };

function formatDate(dateString) {
  // dateString is 'YYYY-MM-DD'; build it as a local date so the day doesn't shift
  const [y, m, d] = dateString.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

function isOverdue(task) {
  if (!task.due_date || task.status === 'completed') return false;
  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time
  return task.due_date < today;
}

function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="task-item editing">
        <TaskForm
          initialTask={task}
          onSubmit={async (data) => {
            const ok = await onUpdate(task.id, data);
            if (ok) setEditing(false);
            return ok;
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  const toggleComplete = () =>
    onUpdate(task.id, { status: task.status === 'completed' ? 'pending' : 'completed' });

  return (
    <li className={`task-item ${task.status === 'completed' ? 'done' : ''}`}>
      <input
        type="checkbox"
        className="task-check"
        checked={task.status === 'completed'}
        onChange={toggleComplete}
        aria-label="Mark as completed"
      />
      <div className="task-body">
        <h3 className="task-title">{task.title}</h3>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          <span className={`badge status-${task.status}`}>{STATUS_LABELS[task.status]}</span>
          <span className={`badge priority-${task.priority}`}>{task.priority} priority</span>
          {task.due_date && (
            <span className={`task-due ${isOverdue(task) ? 'overdue' : ''}`}>
              Due {formatDate(task.due_date)}
              {isOverdue(task) && ' (overdue)'}
            </span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <button className="btn btn-small btn-outline" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button className="btn btn-small btn-danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
