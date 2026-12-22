const COPY = {
  all: ['A blank page', 'Your first note is one click away. Write it down before you forget.'],
  favorites: ['No favorites yet', 'Tap the star on any note to keep it close.'],
  archive: ['Nothing archived', 'Archive notes you want out of the way but not gone.'],
  trash: ['Trash is empty', 'Deleted notes wait here until you remove them for good.'],
};

export default function EmptyState({ view, query, tag, onNew }) {
  let title;
  let text;
  if (query) [title, text] = [`No notes match “${query}”`, 'Try a different word, or clear the search.'];
  else if (tag) [title, text] = [`No notes tagged #${tag}`, 'Add this tag to a note and it will show up here.'];
  else [title, text] = COPY[view];

  return (
    <div className="empty">
      <svg viewBox="0 0 160 130" width="160" height="130" aria-hidden="true">
        <rect x="38" y="26" width="84" height="88" rx="12" fill="#7C6CFF" transform="rotate(8 80 70)" />
        <rect x="34" y="20" width="84" height="92" rx="12" fill="#F6F4FB" stroke="#D9D4EE" strokeWidth="2" />
        <rect x="48" y="38" width="38" height="8" rx="4" fill="#1E1B4B" />
        <rect x="48" y="56" width="56" height="6" rx="3" fill="#D9D4EE" />
        <rect x="48" y="70" width="44" height="6" rx="3" fill="#D9D4EE" />
        <path className="empty-sparkle" transform="translate(128 28)" d="M0 -9C1 -3 3 -1 9 0C3 1 1 3 0 9C-1 3 -3 1 -9 0C-3 -1 -1 -3 0 -9Z" fill="#FFC24B" />
        <circle cx="26" cy="96" r="4" fill="#FF7A6B" />
      </svg>
      <h2>{title}</h2>
      <p>{text}</p>
      {view === 'all' && !query && !tag && (
        <button type="button" className="new-btn" onClick={onNew}>New note</button>
      )}
    </div>
  );
}
