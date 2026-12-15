import { Link } from 'react-router-dom';

const stripHtml = (html) => (html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export default function NoteCard({ note, onDelete }) {
  const preview = stripHtml(note.content);
  return (
    <article className="note-card">
      <Link to={`/notes/${note.id}`} className="note-link">
        <h3>{note.title}</h3>
        <p>{preview.length > 140 ? `${preview.slice(0, 140)}…` : preview || 'No content yet'}</p>
      </Link>
      <div className="note-foot">
        <time dateTime={note.updated_at}>{new Date(note.updated_at).toLocaleDateString()}</time>
        <button type="button" className="link-danger" onClick={() => onDelete(note)}>
          Delete note
        </button>
      </div>
    </article>
  );
}
