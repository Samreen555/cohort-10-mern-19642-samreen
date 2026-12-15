import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteNote, fetchNotes } from '../api/notes';
import { errorMessage } from '../api/client';
import NoteCard from '../components/NoteCard';

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (q) => {
    setLoading(true);
    setError('');
    try {
      setNotes(await fetchNotes(q));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search, load]);

  const remove = async (note) => {
    if (!window.confirm(`Delete "${note.title}"?`)) return;
    try {
      await deleteNote(note.id);
      setNotes((prev) => prev.filter((n) => n.id !== note.id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <main className="page">
      <div className="page-head">
        <h1>Your notes</h1>
        <Link to="/notes/new" className="primary">New note</Link>
      </div>
      <input
        className="search"
        type="search"
        placeholder="Search notes"
        aria-label="Search notes"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {error && <p role="alert" className="error">{error}</p>}
      {loading && <p className="status">Loading…</p>}
      {!loading && !error && notes.length === 0 && (
        <p className="status">{search ? 'No notes match your search.' : 'No notes yet. Create your first note.'}</p>
      )}
      <div className="grid">
        {notes.map((n) => (
          <NoteCard key={n.id} note={n} onDelete={remove} />
        ))}
      </div>
    </main>
  );
}
