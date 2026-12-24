import Icon from './Icon';
import ProfileMenu from './ProfileMenu';

export default function Topbar({ query, onQuery, searchRef, layout, onLayout, onNew, onMenu, onExport, onImport }) {
  return (
    <header className="topbar">
      <button type="button" className="icon-btn menu-btn" aria-label="Open sidebar" onClick={onMenu}>
        <Icon name="menu" />
      </button>

      <div className="search">
        <Icon name="search" size={18} />
        <input
          ref={searchRef}
          type="search"
          aria-label="Search notes"
          placeholder="Search notes and tags  ( / )"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
        {query && (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => onQuery('')}>
            <Icon name="close" size={16} />
          </button>
        )}
      </div>

      <div className="view-toggle" role="group" aria-label="Layout" data-layout={layout}>
        <span className="toggle-pill" aria-hidden="true" />
        <button type="button" aria-label="Grid view" aria-pressed={layout === 'grid'} onClick={() => onLayout('grid')}>
          <Icon name="grid" size={18} />
        </button>
        <button type="button" aria-label="List view" aria-pressed={layout === 'list'} onClick={() => onLayout('list')}>
          <Icon name="list" size={18} />
        </button>
      </div>

      <button type="button" className="new-btn topbar-new" onClick={onNew}>
        <Icon name="plus" size={18} /> <span>New note</span>
      </button>
      <ProfileMenu onExport={onExport} onImport={onImport} />
    </header>
  );
}
