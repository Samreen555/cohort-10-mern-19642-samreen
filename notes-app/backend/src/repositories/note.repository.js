const pool = require('../config/db');

const findAllByUser = async (userId, search) => {
  if (search) {
    const like = `%${search}%`;
    const [rows] = await pool.query(
      'SELECT * FROM notes WHERE user_id = ? AND (title LIKE ? OR content LIKE ?) ORDER BY updated_at DESC',
      [userId, like, like]
    );
    return rows;
  }
  const [rows] = await pool.query(
    'SELECT * FROM notes WHERE user_id = ? ORDER BY updated_at DESC',
    [userId]
  );
  return rows;
};

const findByIdAndUser = async (id, userId) => {
  const [rows] = await pool.query('SELECT * FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
  return rows[0] || null;
};

const create = async (userId, { title, content }) => {
  const [result] = await pool.query(
    'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
    [userId, title, content]
  );
  return result.insertId;
};

const update = async (id, userId, { title, content }) => {
  const [result] = await pool.query(
    'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
    [title, content, id, userId]
  );
  return result.affectedRows > 0;
};

const remove = async (id, userId) => {
  const [result] = await pool.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
};

module.exports = { findAllByUser, findByIdAndUser, create, update, remove };
