const notesService = require('../services/notes.service');

const list = async (req, res) => {
  const notes = await notesService.list(req.user.id, req.query.search);
  res.json({ success: true, notes });
};

const getOne = async (req, res) => {
  const note = await notesService.getOne(Number(req.params.id), req.user.id);
  res.json({ success: true, note });
};

const create = async (req, res) => {
  const note = await notesService.create(req.user.id, req.body);
  res.status(201).json({ success: true, note });
};

const update = async (req, res) => {
  const note = await notesService.update(Number(req.params.id), req.user.id, req.body);
  res.json({ success: true, note });
};

const patch = async (req, res) => {
  const note = await notesService.patch(Number(req.params.id), req.user.id, req.body);
  res.json({ success: true, note });
};

const exportNotes = async (req, res) => {
  const payload = await notesService.exportAll(req.user.id);
  res.setHeader('Content-Disposition', `attachment; filename="notes-export-${payload.exported_at.slice(0, 10)}.json"`);
  res.json(payload);
};

const importNotes = async (req, res) => {
  const imported = await notesService.importMany(req.user.id, req.body.notes);
  res.status(201).json({ success: true, imported });
};

const remove = async (req, res) => {
  await notesService.remove(Number(req.params.id), req.user.id);
  res.json({ success: true, message: 'Note deleted' });
};

module.exports = { list, getOne, create, update, patch, exportNotes, importNotes, remove };
