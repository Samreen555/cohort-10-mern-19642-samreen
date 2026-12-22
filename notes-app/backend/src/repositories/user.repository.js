const { load, save } = require('../config/store');

const findByEmail = async (email) => {
  const { users } = load();
  return users.find((u) => u.email === email) || null;
};

const findById = async (id) => {
  const { users } = load();
  const u = users.find((x) => x.id === id);
  if (!u) return null;
  return { id: u.id, name: u.name, email: u.email, created_at: u.created_at };
};

const create = async ({ name, email, passwordHash }) => {
  const data = load();
  const user = {
    id: data.nextUserId,
    name,
    email,
    password_hash: passwordHash,
    created_at: new Date().toISOString(),
  };
  data.users.push(user);
  data.nextUserId += 1;
  save(data);
  return { id: user.id, name, email };
};

module.exports = { findByEmail, findById, create };
