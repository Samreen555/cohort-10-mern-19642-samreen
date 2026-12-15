import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createNote, fetchNote, updateNote } from '../api/notes';
import { errorMessage } from '../api/client';
import NoteEditor from '../components/NoteEditor';

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [ready, setReady] = useState(!id);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchNote(id)
      .then((n) => {
        setTitle(n.title);
        setContent(n.content || '');
        setReady(true);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [id]);

  const save = async () => {
    if (!title.trim()) {
      setError('Add a title before saving.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (id) await updateNote(id, { title, content });
      else await createNote({ title, content });
      navigate('/');
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <main className="page">
      <input
        className="title-input"
        placeholder="Note title"
        aria-label="Note title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      {ready && <NoteEditor value={content} onChange={setContent} />}
      {error && <p role="alert" className="error">{error}</p>}
      <div className="actions">
        <button type="button" className="primary" onClick={save} disabled={saving}>Save note</button>
        <button type="button" onClick={() => navigate('/')}>Cancel</button>
      </div>
    </main>
  );
}
