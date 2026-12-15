const sanitizeHtml = require('sanitize-html');
const noteRepo = require('../repositories/note.repository');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const clean = (html) => sanitizeHtml(html || '');

const list = (userId, search) => noteRepo.findAllByUser(userId, search);

const getOne = async (id, userId) => {
  const note = await noteRepo.findByIdAndUser(id, userId);
  if (!note) throw new AppError('Note not found', 404);
  return note;
};

const create = async (userId, { title, content }) => {
  const id = await noteRepo.create(userId, { title, content: clean(content) });
  logger.info({ userId, noteId: id }, 'note created');
  return noteRepo.findByIdAndUser(id, userId);
};

const update = async (id, userId, { title, content }) => {
  await getOne(id, userId);
  await noteRepo.update(id, userId, { title, content: clean(content) });
  logger.info({ userId, noteId: id }, 'note updated');
  return noteRepo.findByIdAndUser(id, userId);
};

const remove = async (id, userId) => {
  const deleted = await noteRepo.remove(id, userId);
  if (!deleted) throw new AppError('Note not found', 404);
  logger.info({ userId, noteId: id }, 'note deleted');
};

module.exports = { list, getOne, create, update, remove };
