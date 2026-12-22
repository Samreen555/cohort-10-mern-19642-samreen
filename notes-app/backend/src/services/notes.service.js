const sanitizeHtml = require('sanitize-html');
const noteRepo = require('../repositories/note.repository');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const clean = (html) => sanitizeHtml(html || '');
const cleanTags = (tags = []) =>
  [...new Set(tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 10);

const list = (userId, search) => noteRepo.findAllByUser(userId, search);

const getOne = async (id, userId) => {
  const note = await noteRepo.findByIdAndUser(id, userId);
  if (!note) throw new AppError('Note not found', 404);
  return note;
};

const create = async (userId, { title, content, color, tags }) => {
  const id = await noteRepo.create(userId, { title, content: clean(content), color, tags: cleanTags(tags) });
  logger.info({ userId, noteId: id }, 'note created');
  return noteRepo.findByIdAndUser(id, userId);
};

const update = async (id, userId, { title, content, color, tags }) => {
  await getOne(id, userId);
  await noteRepo.update(id, userId, {
    title,
    content: clean(content),
    color,
    tags: tags === undefined ? undefined : cleanTags(tags),
  });
  logger.info({ userId, noteId: id }, 'note updated');
  return noteRepo.findByIdAndUser(id, userId);
};

/** Partial change: favorite, pin, archive, colour, tags, or move to/from trash. */
const patch = async (id, userId, changes) => {
  await getOne(id, userId);
  const { trashed, ...fields } = changes;
  if (fields.tags !== undefined) fields.tags = cleanTags(fields.tags);
  if (trashed !== undefined) {
    fields.deleted_at = trashed ? new Date().toISOString() : null;
    if (trashed) fields.is_pinned = false;
  }
  await noteRepo.patch(id, userId, fields);
  logger.info({ userId, noteId: id, changes: Object.keys(changes) }, 'note patched');
  return noteRepo.findByIdAndUser(id, userId);
};

const remove = async (id, userId) => {
  const deleted = await noteRepo.remove(id, userId);
  if (!deleted) throw new AppError('Note not found', 404);
  logger.info({ userId, noteId: id }, 'note deleted');
};

module.exports = { list, getOne, create, update, patch, remove };
