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

const PORTABLE = ['title', 'content', 'color', 'tags', 'is_favorite', 'is_pinned', 'is_archived', 'created_at', 'updated_at'];
const FLAGS = ['is_favorite', 'is_pinned', 'is_archived'];

/** Everything the user owns except trashed notes, in a portable shape (no ids). */
const exportAll = async (userId) => {
  const notes = (await noteRepo.findAllByUser(userId)).filter((n) => !n.deleted_at);
  logger.info({ userId, count: notes.length }, 'notes exported');
  return {
    app: 'notes-app',
    version: 1,
    exported_at: new Date().toISOString(),
    notes: notes.map((n) => Object.fromEntries(PORTABLE.map((key) => [key, n[key]]))),
  };
};

const importMany = async (userId, items) => {
  let imported = 0;
  for (const item of items) {
    // eslint-disable-next-line no-await-in-loop
    const id = await noteRepo.create(userId, {
      title: item.title,
      content: clean(item.content),
      color: item.color,
      tags: cleanTags(item.tags),
    });
    const flags = Object.fromEntries(FLAGS.filter((f) => item[f]).map((f) => [f, true]));
    // eslint-disable-next-line no-await-in-loop
    if (Object.keys(flags).length) await noteRepo.patch(id, userId, flags);
    imported += 1;
  }
  logger.info({ userId, imported }, 'notes imported');
  return imported;
};

const remove = async (id, userId) => {
  const deleted = await noteRepo.remove(id, userId);
  if (!deleted) throw new AppError('Note not found', 404);
  logger.info({ userId, noteId: id }, 'note deleted');
};

module.exports = { list, getOne, create, update, patch, exportAll, importMany, remove };
