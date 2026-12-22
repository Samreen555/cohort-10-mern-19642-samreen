import { useEffect, useMemo, useRef, useState } from 'react';
import NoteEditor from '../NoteEditor';
import Icon from './Icon';
import { errorMessage } from '../../api/client';

export const COLORS = [['none', 'None'], ['sun', 'Sun'], ['coral', 'Coral'], ['mint', 'Mint'], ['sky', 'Sky'], ['lilac', 'Lilac']];

function TagInput({ tags, onChange }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const tag = raw.trim().toLowerCase().replace(/^#/, '').slice(0, 30);
    if (tag && !tags.includes(tag) && tags.length < 10) onChange([...tags, tag]);
    setText('');
  };
  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(text);
    } else if (e.key === 'Backspace' && !text && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };
  return (
    <div className="taginput">
      {tags.map((t) => (
        <span key={t} className="chip chip--edit">
          #{t}
          <button type="button" aria-label={`Remove tag ${t}`} onClick={() => onChange(tags.filter((x) => x !== t))}>
            <Icon name="close" size={12} />
          </button>
        </span>
      ))}
      <input
        aria-label="Add tag"
        placeholder={tags.length ? '' : 'Add tags (press Enter)'}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => text && add(text)}
      />
    </div>
  );
}

export default function NoteModal({ note, onSave, onClose }) {
  const initial = useMemo(
    () => ({ title: note?.title || '', content: note?.content || '', color: note?.color || 'none', tags: note?.tags || [] }),
    [note]
  );
  const [draft, setDraft] = useState(initial);
  const [titleError, setTitleError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const opener = useRef(document.activeElement);

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const set = (key) => (value) => setDraft((d) => ({ ...d, [key]: value }));
  const requestClose = () => (dirty ? setConfirmDiscard(true) : onClose());

  useEffect(() => {
    titleRef.current?.focus();
    const el = opener.current;
    return () => el?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') requestClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const save = async () => {
    if (!draft.title.trim()) {
      setTitleError('Add a title before saving.');
      titleRef.current?.focus();
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave({ ...draft, title: draft.title.trim() });
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      save();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusable = dialogRef.current.querySelectorAll('button:not([disabled]), input, [contenteditable="true"]');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
      <div className={`modal c-${draft.color}`} role="dialog" aria-modal="true" aria-label={note ? 'Edit note' : 'New note'} ref={dialogRef} onKeyDown={onKeyDown}>
        <header className="modal-head">
          <span className="modal-kicker">{note ? 'Edit note' : 'New note'}</span>
          <button type="button" className="icon-btn" aria-label="Close editor" onClick={requestClose}><Icon name="close" /></button>
        </header>

        <div className="modal-body">
          <input
            ref={titleRef}
            className="modal-title"
            placeholder="Title"
            aria-label="Note title"
            aria-invalid={Boolean(titleError)}
            value={draft.title}
            onChange={(e) => { set('title')(e.target.value); setTitleError(''); }}
          />
          {titleError && <p className="modal-error">{titleError}</p>}
          <NoteEditor value={draft.content} onChange={set('content')} />
        </div>

        <div className="modal-meta">
          <div className="swatches" role="radiogroup" aria-label="Note color">
            {COLORS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={draft.color === id}
                aria-label={label}
                title={label}
                className={`swatch c-${id}`}
                onClick={() => set('color')(id)}
              />
            ))}
          </div>
          <TagInput tags={draft.tags} onChange={set('tags')} />
        </div>

        <footer className="modal-foot">
          {error && <p role="alert" className="modal-error">{error}</p>}
          {confirmDiscard ? (
            <div className="discard">
              <span>Discard your changes?</span>
              <button type="button" className="ghost-btn" onClick={() => setConfirmDiscard(false)}>Keep editing</button>
              <button type="button" className="danger-btn" onClick={onClose}>Discard</button>
            </div>
          ) : (
            <>
              <span className="hint">Ctrl + Enter to save</span>
              <button type="button" className="ghost-btn" onClick={requestClose}>Cancel</button>
              <button type="button" className="new-btn" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save note'}</button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
}
