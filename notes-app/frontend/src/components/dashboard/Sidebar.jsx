import Logo from '../Logo';
import Icon from './Icon';
import { tagColor } from '../../utils/format';

const NAV = [
  { id: 'all', label: 'All notes', icon: 'notes' },
  { id: 'favorites', label: 'Favorites', icon: 'star' },
  { id: 'archive', label: 'Archive', icon: 'archive' },
  { id: 'trash', label: 'Trash', icon: 'trash' },
];

export default function Sidebar({ view, onView, counts, tags, activeTag, onTag, collapsed, onToggle, drawerOpen, onCloseDrawer }) {
  return (
    <>
      <aside className={`sidebar${collapsed ? ' is-collapsed' : ''}${drawerOpen ? ' is-open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-head">
          <Logo onDark size={34} />
          <button
            type="button"
            className="collapse-btn"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            onClick={onToggle}
          >
            <Icon name="chevron" size={18} />
          </button>
          <button type="button" className="collapse-btn drawer-close" aria-label="Close sidebar" onClick={onCloseDrawer}>
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav aria-label="Folders" className="side-nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item${view === item.id ? ' is-active' : ''}`}
              aria-current={view === item.id ? 'page' : undefined}
              title={item.label}
              onClick={() => onView(item.id)}
            >
              <Icon name={item.icon} />
              <span className="nav-label">{item.label}</span>
              <span className="nav-count">{counts[item.id]}</span>
            </button>
          ))}
        </nav>

        <div className="side-tags">
          <p className="side-title"><Icon name="tag" size={16} /> <span>Tags</span></p>
          {tags.length === 0 ? (
            <p className="side-empty">Tags you add to notes show up here.</p>
          ) : (
            <ul>
              {tags.map((t) => (
                <li key={t.name}>
                  <button
                    type="button"
                    className={`tag-item${activeTag === t.name ? ' is-active' : ''}`}
                    aria-pressed={activeTag === t.name}
                    title={`#${t.name}`}
                    onClick={() => onTag(activeTag === t.name ? null : t.name)}
                  >
                    <span className="dot" style={{ background: tagColor(t.name) }} />
                    <span className="tag-name">{t.name}</span>
                    <span className="nav-count">{t.count}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
      {drawerOpen && <div className="scrim" onClick={onCloseDrawer} aria-hidden="true" />}
    </>
  );
}
