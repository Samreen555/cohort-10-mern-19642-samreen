const COLORS = ['none', 'sun', 'coral', 'mint', 'sky', 'lilac'];
export const MAX_IMPORT = 500;

const fileError = (message) => Object.assign(new Error(message), { isFileError: true });

export const downloadJson = (filename, data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export const readFileText = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(fileError('Could not read that file.'));
    reader.readAsText(file);
  });

const cleanItem = (raw) => {
  if (!raw || typeof raw !== 'object') return null;
  const content = typeof raw.content === 'string' ? raw.content : '';
  const title = String(raw.title ?? '').trim().slice(0, 255) || (content ? 'Untitled note' : '');
  if (!title) return null;
  const tags = Array.isArray(raw.tags)
    ? [...new Set(raw.tags.map((t) => String(t).trim().toLowerCase().slice(0, 30)).filter(Boolean))].slice(0, 10)
    : [];
  return {
    title,
    content,
    color: COLORS.includes(raw.color) ? raw.color : 'none',
    tags,
    is_favorite: raw.is_favorite === true,
    is_pinned: raw.is_pinned === true,
    is_archived: raw.is_archived === true,
  };
};

/** Turns the text of an export file into clean notes. Throws an error with a readable message. */
export const parseImportFile = (text) => {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw fileError('That file is not valid JSON.');
  }
  const list = Array.isArray(data) ? data : data?.notes;
  if (!Array.isArray(list)) throw fileError('No notes were found in that file.');
  const notes = list.map(cleanItem).filter(Boolean);
  if (notes.length === 0) throw fileError('That file has no notes to import.');
  if (notes.length > MAX_IMPORT) throw fileError(`Import up to ${MAX_IMPORT} notes at a time.`);
  return { notes, skipped: list.length - notes.length };
};
