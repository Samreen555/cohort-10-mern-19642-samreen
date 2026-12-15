const authService = require('../services/auth.service');

const signup = async (req, res) => {
  const data = await authService.signup(req.body);
  res.status(201).json({ success: true, ...data });
};

const login = async (req, res) => {
  const data = await authService.login(req.body);
  res.json({ success: true, ...data });
};

const me = async (req, res) => {
  const user = await authService.getProfile(req.user.id);
  res.json({ success: true, user });
};

const logout = async (req, res) => {
  authService.logout(req.user.id);
  res.json({ success: true, message: 'Logged out' });
};

module.exports = { signup, login, me, logout };
