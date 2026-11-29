// Task management service - business rules for tasks
const taskRepository = require('../repositories/taskRepository');
const AppError = require('../utils/AppError');

async function getTasks(userId, filters) {
  return taskRepository.findAllByUser(userId, filters);
}

async function getTask(userId, taskId) {
  const task = await taskRepository.findByIdAndUser(taskId, userId);
  // Return 404 (not 403) so users can't find out other users' task ids
  if (!task) throw new AppError('Task not found', 404);
  return task;
}

async function createTask(userId, data) {
  return taskRepository.create(userId, {
    title: data.title,
    description: data.description || null,
    status: data.status || 'pending',
    priority: data.priority || 'medium',
    due_date: data.due_date || null,
  });
}

async function updateTask(userId, taskId, data) {
  const fields = {
    title: data.title,
    description: data.description,
    status: data.status,
    priority: data.priority,
    due_date: data.due_date,
  };
  // Empty values mean "clear this field"
  if (fields.description === '') fields.description = null;
  if (fields.due_date === '') fields.due_date = null;

  const updated = await taskRepository.update(taskId, userId, fields);
  if (!updated) throw new AppError('Task not found', 404);
  return updated;
}

async function deleteTask(userId, taskId) {
  const deleted = await taskRepository.remove(taskId, userId);
  if (!deleted) throw new AppError('Task not found', 404);
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
