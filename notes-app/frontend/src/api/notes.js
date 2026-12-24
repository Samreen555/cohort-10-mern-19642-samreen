import api from './client';

export const fetchNotes = (search) =>
  api.get('/notes', { params: search ? { search } : {} }).then((r) => r.data.notes);
export const fetchNote = (id) => api.get(`/notes/${id}`).then((r) => r.data.note);
export const createNote = (data) => api.post('/notes', data).then((r) => r.data.note);
export const updateNote = (id, data) => api.put(`/notes/${id}`, data).then((r) => r.data.note);
/** Partial change: { is_favorite, is_pinned, is_archived, trashed, color, tags } */
export const patchNote = (id, changes) => api.patch(`/notes/${id}`, changes).then((r) => r.data.note);
/** Permanent delete. */
export const deleteNote = (id) => api.delete(`/notes/${id}`);
/** Returns the portable export file: { app, version, exported_at, notes }. */
export const exportNotes = () => api.get('/notes/export').then((r) => r.data);
/** Sends parsed notes to the server; resolves with how many were imported. */
export const importNotes = (notes) => api.post('/notes/import', { notes }).then((r) => r.data.imported);
