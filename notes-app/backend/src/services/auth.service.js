const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userRepo = require('../repositories/user.repository');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

const signToken = (user) => jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: jwtExpiresIn });

const signup = async ({ name, email, password }) => {
  const existing = await userRepo.findByEmail(email);
  if (existing) {
    logger.warn({ email }, 'signup failed: email already registered');
    throw new AppError('Email already registered', 409);
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await userRepo.create({ name, email, passwordHash });
  logger.info({ userId: user.id }, 'user signed up');
  return { user, token: signToken(user) };
};

const login = async ({ email, password }) => {
  const user = await userRepo.findByEmail(email);
  const valid = user && (await bcrypt.compare(password, user.password_hash));
  if (!valid) {
    logger.warn({ email }, 'login failed: invalid credentials');
    throw new AppError('Invalid email or password', 401);
  }
  logger.info({ userId: user.id }, 'user logged in');
  return { user: { id: user.id, name: user.name, email: user.email }, token: signToken(user) };
};

const getProfile = async (userId) => {
  const user = await userRepo.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const logout = (userId) => {
  logger.info({ userId }, 'user logged out');
};

module.exports = { signup, login, getProfile, logout };
