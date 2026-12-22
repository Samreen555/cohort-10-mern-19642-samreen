import Icon from './dashboard/Icon';
import { formatTime, tagColor } from '../utils/format';

export default function NoteCard({ note, preview, view, leaving, onOpen, onAction }) {
  const inTrash = view === 'trash';
  const shown = note.tags.slice(0, 3);
  const extra = note.tags.length - shown.length;
  const act = (type) => (e) => {
    e.stopPropagation();
    onAction(note, type);
  };

  return (
    <article
      className={`note-card c-${note.color}${leaving ? ' is-leaving' : ''}${inTrash ? ' in-trash' : ''}`}
      data-flip={note.id}
    >
      <button type="button" className="note-open" onClick={() => !inTrash && onOpen(note)}>
        <span className="note-title">{note.title}</span>
        <span className="note-preview">{preview || 'No content yet'}</span>
        <span className="note-tags">
          {shown.map((t) => (
            <span key={t} className="chip"><i style={{ background: tagColor(t) }} />{t}</span>
          ))}
          {extra > 0 && <span className="chip chip--more">+{extra}</span>}
        </span>
        <span className="note-meta">
          {note.is_pinned && <Icon name="pin" size={14} filled />}
          {note.is_favorite && <Icon name="star" size={14} filled />}
          <time dateTime={inTrash ? note.deleted_at : note.updated_at}>
            {inTrash ? `Deleted ${formatTime(note.deleted_at)}` : formatTime(note.updated_at)}
          </time>
        </span>
      </button>

      <div className="note-actions">
        {inTrash ? (
          <>
            <button type="button" className="act act--restore" aria-label="Restore note" title="Restore" onClick={act('restore')}>
              <Icon name="restore" size={18} />
            </button>
            <button type="button" className="act act--danger" aria-label="Delete forever" title="Delete forever" onClick={act('delete')}>
              <Icon name="trash" size={18} />
            </button>
          </>
        ) : (
          <>
            <button type="button" className="act act--pin" aria-label={note.is_pinned ? 'Unpin note' : 'Pin note'} title={note.is_pinned ? 'Unpin' : 'Pin'} aria-pressed={note.is_pinned} onClick={act('pin')}>
              <Icon name="pin" size={18} filled={note.is_pinned} />
            </button>
            <button type="button" className="act act--star" aria-label={note.is_favorite ? 'Remove from favorites' : 'Add to favorites'} title={note.is_favorite ? 'Unfavorite' : 'Favorite'} aria-pressed={note.is_favorite} onClick={act('favorite')}>
              <Icon name="star" size={18} filled={note.is_favorite} />
            </button>
            <button type="button" className="act" aria-label={note.is_archived ? 'Unarchive note' : 'Archive note'} title={note.is_archived ? 'Unarchive' : 'Archive'} onClick={act('archive')}>
              <Icon name="archive" size={18} />
            </button>
            <button type="button" className="act act--danger" aria-label="Move to trash" title="Move to trash" onClick={act('trash')}>
              <Icon name="trash" size={18} />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
