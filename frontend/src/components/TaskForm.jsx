// Used for both "Add task" and "Edit task"
import { useState } from 'react';
import { validateTask } from '../utils/validators';

const EMPTY_TASK = { title: '', description: '', status: 'pending', priority: 'medium', due_date: '' };

function TaskForm({ initialTask, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY_TASK,
    ...(initialTask && {
      title: initialTask.title,
      description: initialTask.description || '',
      status: initialTask.status,
      priority: initialTask.priority,
      due_date: initialTask.due_date || '',
    }),
  }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const isEdit = Boolean(initialTask);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateTask(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    const success = await onSubmit({ ...form, title: form.title.trim(), description: form.description.trim() });
    setSubmitting(false);
    if (success && !isEdit) setForm(EMPTY_TASK);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor={`title-${initialTask?.id ?? 'new'}`}>Title *</label>
        <input
          id={`title-${initialTask?.id ?? 'new'}`}
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="What needs to be done?"
          maxLength={200}
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      <div className="form-group">
        <label htmlFor={`desc-${initialTask?.id ?? 'new'}`}>Description</label>
        <textarea
          id={`desc-${initialTask?.id ?? 'new'}`}
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={2}
          placeholder="Optional details"
          maxLength={2000}
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Status</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="form-group">
          <label>Priority</label>
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="form-group">
          <label>Due date</label>
          <input type="date" name="due_date" value={form.due_date} onChange={handleChange} />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add task'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
