import api from './axios';

// filters = { search, status, priority, sortBy, order }
export const getTasks = (filters = {}) => {
  // Don't send empty filters
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
  return api.get('/tasks', { params }).then((res) => res.data.data);
};

export const createTask = (task) => api.post('/tasks', task).then((res) => res.data.data);

export const updateTask = (id, task) => api.put(`/tasks/${id}`, task).then((res) => res.data.data);

export const deleteTask = (id) => api.delete(`/tasks/${id}`);
