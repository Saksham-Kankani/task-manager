// Controllers read the request, call the service, and send the response
const { matchedData } = require('express-validator');
const authService = require('../services/authService');

async function register(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const result = await authService.register(data);
  res.status(201).json({ success: true, message: 'Registration successful', data: result });
}

async function login(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const result = await authService.login(data);
  res.json({ success: true, message: 'Login successful', data: result });
}

// JWT is stateless, so logout means the client deletes its token.
// This endpoint exists so the frontend has a clear "logout" call.
async function logout(req, res) {
  res.json({ success: true, message: 'Logged out successfully' });
}

async function me(req, res) {
  const user = await authService.getProfile(req.user.id);
  res.json({ success: true, data: { user } });
}

module.exports = { register, login, logout, me };
