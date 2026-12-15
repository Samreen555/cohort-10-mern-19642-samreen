const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError');
const { jwtSecret } = require('../config/env');

module.exports = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(new AppError('Authentication required', 401));
  try {
    req.user = jwt.verify(token, jwtSecret);
    return next();
  } catch (err) {
    return next(new AppError('Invalid or expired token', 401));
  }
};
