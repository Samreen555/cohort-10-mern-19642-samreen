import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createNote, deleteNote, exportNotes, fetchNotes, importNotes, patchNote, updateNote } from '../api/notes';
import { errorMessage } from '../api/client';
import useFlip from '../hooks/useFlip';
import usePref from '../hooks/usePref';
import { htmlToText } from '../utils/format';
import { downloadJson, parseImportFile, readFileText } from '../utils/notesFile';
import Sidebar from '../components/dashboard/Sidebar';
import Topbar from '../components/dashboard/Topbar';
import NoteCard from '../components/NoteCard';
import NoteModal from '../components/dashboard/NoteModal';
import EmptyState from '../components/dashboard/EmptyState';
import Toast from '../components/dashboard/Toast';
import Icon from '../components/dashboard/Icon';
import '../styles/dashboard.css';

const EXIT_MS = 260;

const VIEWS = {
  all: { label: 'All notes', match: (n) => !n.deleted_at && !n.is_archived },
  favorites: { label: 'Favorites', match: (n) => !n.deleted_at && !n.is_archived && n.is_favorite },
  archive: { label: 'Archive', match: (n) => !n.deleted_at && n.is_archived },
  trash: { label: 'Trash', match: (n) => Boolean(n.deleted_at) },
};

const normalize = (n) => ({
  color: 'none', is_favorite: false, is_pinned: false, is_archived: false, deleted_at: null, ...n, tags: n.tags || [],
});

/** Maps an API patch to the fields held in local state. */
const toLocal = ({ trashed, ...rest }) => {
  const local = { ...rest };
  if (trashed !== undefined) {
    local.deleted_at = trashed ? new Date().toISOString() : null;
    if (trashed) local.is_pinned = false;
  }
  return local;
};

const byPinnedThenRecent = (a, b) =>
  Number(b.is_pinned) - Number(a.is_pinned) || new Date(b.updated_at) - new Date(a.updated_at);

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('all');
  const [tag, setTag] = useState(null);
  const [query, setQuery] = useState('');
  const [layout, setLayout] = usePref('notes_layout', 'grid');
  const [collapsed, setCollapsed] = usePref('notes_sidebar_collapsed', false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [leaving, setLeaving] = useState(() => new Set());
  const [toast, setToast] = useState(null);
  const scrollRef = useRef(null);
  const searchRef = useRef(null);
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setNotes((await fetchNotes()).map(normalize));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const showToast = useCallback((text, action) => setToast({ id: Date.now(), text, action }), []);
  const closeToast = useCallback(() => setToast(null), []);

  // ---- derived data ----
  const plain = useMemo(() => new Map(notes.map((n) => [n.id, htmlToText(n.content)])), [notes]);
  const counts = useMemo(
    () => Object.fromEntries(Object.entries(VIEWS).map(([id, v]) => [id, notes.filter(v.match).length])),
    [notes]
  );
  const tags = useMemo(() => {
    const tally = new Map();
    notes.filter((n) => !n.deleted_at).forEach((n) => n.tags.forEach((t) => tally.set(t, (tally.get(t) || 0) + 1)));
    return [...tally].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  }, [notes]);

  useEffect(() => { if (tag && !tags.some((t) => t.name === tag)) setTag(null); }, [tags, tag]);

  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () =>
      notes
        .filter(VIEWS[view].match)
        .filter((n) => !tag || n.tags.includes(tag))
        .filter((n) => !q || n.title.toLowerCase().includes(q) || plain.get(n.id).toLowerCase().includes(q) || n.tags.some((t) => t.includes(q)))
        .sort(view === 'trash' ? (a, b) => new Date(b.deleted_at) - new Date(a.deleted_at) : byPinnedThenRecent),
    [notes, view, tag, q, plain]
  );
  const pinned = view === 'trash' ? [] : visible.filter((n) => n.is_pinned);

  useFlip(scrollRef, [visible, layout, collapsed, loading]);

  // ---- actions ----
  const mutate = useCallback((note, changes, { toastText, undo } = {}) => {
    const local = toLocal(changes);
    const leavesView = !VIEWS[view].match({ ...note, ...local });
    const commit = () => {
      setNotes((list) => list.map((n) => (n.id === note.id ? { ...n, ...local } : n)));
      patchNote(note.id, changes)
        .then((saved) => setNotes((list) => list.map((n) => (n.id === saved.id ? normalize(saved) : n))))
        .catch((err) => {
          setNotes((list) => list.map((n) => (n.id === note.id ? note : n)));
          showToast(errorMessage(err));
        });
      if (toastText) showToast(toastText, undo && { label: 'Undo', run: () => mutate(note, undo) });
    };
    if (!leavesView) return commit();
    setLeaving((s) => new Set(s).add(note.id));
    return setTimeout(() => {
      commit();
      setLeaving((s) => { const next = new Set(s); next.delete(note.id); return next; });
    }, EXIT_MS);
  }, [view, showToast]);

  const removeForever = useCallback((note) => {
    if (!window.confirm(`Delete “${note.title}” forever? This cannot be undone.`)) return;
    setLeaving((s) => new Set(s).add(note.id));
    setTimeout(async () => {
      try {
        await deleteNote(note.id);
        setNotes((list) => list.filter((n) => n.id !== note.id));
      } catch (err) {
        showToast(errorMessage(err));
      }
      setLeaving((s) => { const next = new Set(s); next.delete(note.id); return next; });
    }, EXIT_MS);
  }, [showToast]);

  const emptyTrash = async () => {
    const doomed = notes.filter((n) => n.deleted_at);
    if (!window.confirm(`Permanently delete ${doomed.length} note(s)? This cannot be undone.`)) return;
    try {
      await Promise.all(doomed.map((n) => deleteNote(n.id)));
      setNotes((list) => list.filter((n) => !n.deleted_at));
      showToast('Trash emptied');
    } catch (err) {
      showToast(errorMessage(err));
      load();
    }
  };

  const onAction = (note, type) => {
    switch (type) {
      case 'pin': return mutate(note, { is_pinned: !note.is_pinned });
      case 'favorite': return mutate(note, { is_favorite: !note.is_favorite });
      case 'archive':
        return mutate(note, { is_archived: !note.is_archived }, {
          toastText: note.is_archived ? 'Note unarchived' : 'Note archived',
          undo: { is_archived: note.is_archived },
        });
      case 'trash': return mutate(note, { trashed: true }, { toastText: 'Moved to Trash', undo: { trashed: false } });
      case 'restore': return mutate(note, { trashed: false }, { toastText: 'Note restored' });
      case 'delete': return removeForever(note);
      default: return undefined;
    }
  };

  const plural = (n) => `${n} ${n === 1 ? 'note' : 'notes'}`;

  const exportFile = async () => {
    try {
      const file = await exportNotes();
      downloadJson(`notes-export-${new Date().toISOString().slice(0, 10)}.json`, file);
      showToast(`Exported ${plural(file.notes.length)}`);
    } catch (err) {
      showToast(errorMessage(err));
    }
  };

  const importFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { notes: items, skipped } = parseImportFile(await readFileText(file));
      const count = await importNotes(items);
      setView('all');
      setTag(null);
      setQuery('');
      await load();
      showToast(`Imported ${plural(count)}${skipped ? ` (${skipped} skipped)` : ''}`);
    } catch (err) {
      showToast(err.response ? errorMessage(err) : err.message);
    }
  };

  const save = async (data) => {
    if (editing === 'new') {
      const created = normalize(await createNote(data));
      setNotes((list) => [created, ...list]);
      setView((v) => (v === 'trash' || v === 'archive' ? 'all' : v));
    } else {
      const updated = normalize(await updateNote(editing.id, data));
      setNotes((list) => list.map((n) => (n.id === updated.id ? updated : n)));
    }
    setEditing(null);
  };

  // ---- keyboard shortcuts: "/" searches, "n" creates ----
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      const typing = t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
      if (typing || editing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'n') { e.preventDefault(); setEditing('new'); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [editing]);

  const chooseView = (id) => { setView(id); setDrawerOpen(false); };
  const cards = (list) => list.map((n) => (
    <NoteCard key={n.id} note={n} preview={plain.get(n.id)} view={view} leaving={leaving.has(n.id)} onOpen={setEditing} onAction={onAction} />
  ));

  return (
    <div className="dash">
      <Sidebar
        view={view} onView={chooseView} counts={counts} tags={tags} activeTag={tag} onTag={(t) => { setTag(t); setDrawerOpen(false); }}
        collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)}
      />

      <div className="dash-main">
        <Topbar query={query} onQuery={setQuery} searchRef={searchRef} layout={layout} onLayout={setLayout} onNew={() => setEditing('new')} onMenu={() => setDrawerOpen(true)} onExport={exportFile} onImport={() => fileRef.current?.click()} />

        <div className="dash-scroll" ref={scrollRef}>
          <div className="list-head">
            <div>
              <h1 key={view} className="view-title">{VIEWS[view].label}</h1>
              <p className="list-sub">{visible.length} {visible.length === 1 ? 'note' : 'notes'}{q ? ` matching “${query.trim()}”` : ''}</p>
            </div>
            <div className="list-tools">
              {tag && (
                <button type="button" className="chip chip--filter" onClick={() => setTag(null)} aria-label={`Clear tag filter ${tag}`}>
                  #{tag} <Icon name="close" size={12} />
                </button>
              )}
              {view === 'trash' && counts.trash > 0 && (
                <button type="button" className="danger-btn" onClick={emptyTrash}>Empty trash</button>
              )}
            </div>
          </div>

          {error && (
            <p role="alert" className="dash-error">{error} <button type="button" onClick={load}>Try again</button></p>
          )}

          {loading ? (
            <div className="notes" data-layout={layout} aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="note-card skeleton" style={{ '--i': i }} />)}
            </div>
          ) : visible.length === 0 ? (
            !error && <EmptyState view={view} query={query.trim()} tag={tag} onNew={() => setEditing('new')} />
          ) : (
            <div className="notes" data-layout={layout}>
              {pinned.length > 0 && <h2 key="label-pinned" className="group-label">Pinned</h2>}
              {cards(pinned)}
              {pinned.length > 0 && visible.length > pinned.length && <h2 key="label-others" className="group-label">Others</h2>}
              {cards(visible.filter((n) => !pinned.includes(n)))}
            </div>
          )}
        </div>
      </div>

      <button type="button" className="fab" aria-label="New note" onClick={() => setEditing('new')}><Icon name="plus" size={26} /></button>
      <input ref={fileRef} type="file" accept=".json,application/json" hidden aria-label="Import notes file" onChange={importFile} />
      {editing && <NoteModal note={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
