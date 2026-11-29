const { matchedData } = require('express-validator');
const taskService = require('../services/taskService');

async function getTasks(req, res) {
  const filters = matchedData(req, { locations: ['query'] });
  const tasks = await taskService.getTasks(req.user.id, filters);
  res.json({ success: true, count: tasks.length, data: tasks });
}

async function getTask(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const task = await taskService.getTask(req.user.id, id);
  res.json({ success: true, data: task });
}

async function createTask(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const task = await taskService.createTask(req.user.id, data);
  res.status(201).json({ success: true, message: 'Task created', data: task });
}

async function updateTask(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  const data = matchedData(req, { locations: ['body'] });
  const task = await taskService.updateTask(req.user.id, id, data);
  res.json({ success: true, message: 'Task updated', data: task });
}

async function deleteTask(req, res) {
  const { id } = matchedData(req, { locations: ['params'] });
  await taskService.deleteTask(req.user.id, id);
  res.json({ success: true, message: 'Task deleted' });
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
