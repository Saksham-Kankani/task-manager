// Business logic for registration and login
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

async function register({ name, email, password }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userRepository.create({ name, email, passwordHash });
  return { user, token: generateToken(user) };
}

async function login({ email, password }) {
  const user = await userRepository.findByEmail(email);
  // Same message for both cases so attackers can't guess valid emails
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError('Invalid email or password', 401);
  }

  const { password_hash, ...safeUser } = user;
  return { user: safeUser, token: generateToken(user) };
}

async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
}

module.exports = { register, login, getProfile };
