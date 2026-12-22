const { load, save } = require('../config/store');

const DEFAULTS = { color: 'none', tags: [], is_favorite: false, is_pinned: false, is_archived: false, deleted_at: null };
const PATCHABLE = ['is_favorite', 'is_pinned', 'is_archived', 'deleted_at', 'color', 'tags'];
const withDefaults = (n) => ({ ...DEFAULTS, ...n });
const mine = (notes, userId) => notes.filter((n) => n.user_id === userId).map(withDefaults);

const findAllByUser = async (userId, search) => {
  const term = (search || '').toLowerCase();
  return mine(load().notes, userId)
    .filter((n) => !term || n.title.toLowerCase().includes(term) || (n.content || '').toLowerCase().includes(term) || n.tags.some((t) => t.includes(term)))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
};

const findByIdAndUser = async (id, userId) => mine(load().notes, userId).find((n) => n.id === id) || null;

const create = async (userId, { title, content, color, tags }) => {
  const data = load();
  const now = new Date().toISOString();
  const note = {
    ...DEFAULTS,
    id: data.nextNoteId,
    user_id: userId,
    title,
    content,
    color: color || 'none',
    tags: tags || [],
    created_at: now,
    updated_at: now,
  };
  data.notes.push(note);
  data.nextNoteId += 1;
  save(data);
  return note.id;
};

const update = async (id, userId, { title, content, color, tags }) => {
  const data = load();
  const note = data.notes.find((n) => n.id === id && n.user_id === userId);
  if (!note) return false;
  note.title = title;
  note.content = content;
  if (color !== undefined) note.color = color;
  if (tags !== undefined) note.tags = tags;
  note.updated_at = new Date().toISOString();
  save(data);
  return true;
};

/** Changes flags, colour, tags or trash state without touching updated_at. */
const patch = async (id, userId, changes) => {
  const data = load();
  const note = data.notes.find((n) => n.id === id && n.user_id === userId);
  if (!note) return false;
  PATCHABLE.forEach((key) => {
    if (changes[key] !== undefined) note[key] = changes[key];
  });
  save(data);
  return true;
};

const remove = async (id, userId) => {
  const data = load();
  const before = data.notes.length;
  data.notes = data.notes.filter((n) => !(n.id === id && n.user_id === userId));
  if (data.notes.length === before) return false;
  save(data);
  return true;
};

module.exports = { findAllByUser, findByIdAndUser, create, update, patch, remove };
