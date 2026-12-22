import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import * as notesApi from '../api/notes';
import { useAuth } from '../context/AuthContext';

jest.mock('../api/notes');
jest.mock('../context/AuthContext');
jest.mock('../components/NoteEditor', () => ({ value, onChange }) => (
  <textarea aria-label="Body" value={value} onChange={(e) => onChange(e.target.value)} />
));
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => mockNavigate }));

const base = { color: 'none', tags: [], is_favorite: false, is_pinned: false, is_archived: false, deleted_at: null, updated_at: '2026-12-20T10:00:00Z' };
const fixtures = () => [
  { ...base, id: 1, title: 'Groceries', content: '<p>Milk and eggs</p>', is_pinned: true, tags: ['home'], color: 'sun' },
  { ...base, id: 2, title: 'Ideas', content: '<p>Build a notes app</p>', is_favorite: true, tags: ['work'] },
  { ...base, id: 3, title: 'Old plan', content: '<p>Archived stuff</p>', is_archived: true },
  { ...base, id: 4, title: 'Junk', content: '<p>Trash me</p>', deleted_at: '2026-12-19T10:00:00Z' },
];

const renderPage = async () => {
  render(<MemoryRouter><Dashboard /></MemoryRouter>);
  await screen.findByText('Groceries');
};
const card = (title) => screen.getByText(title).closest('article');

describe('Dashboard', () => {
  let logout;
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    logout = jest.fn().mockResolvedValue();
    useAuth.mockReturnValue({ user: { name: 'Sam', email: 's@s.com' }, logout });
    notesApi.fetchNotes.mockResolvedValue(fixtures());
    notesApi.patchNote.mockImplementation((id, ch) =>
      Promise.resolve({ ...fixtures().find((n) => n.id === id), ...('trashed' in ch ? { deleted_at: ch.trashed ? '2026-12-21T00:00:00Z' : null } : ch) })
    );
    jest.spyOn(window, 'confirm').mockReturnValue(true);
  });

  it('shows active notes only, pinned first, with folder counts', async () => {
    await renderPage();
    expect(screen.getByText('Ideas')).toBeInTheDocument();
    expect(screen.queryByText('Old plan')).not.toBeInTheDocument();
    expect(screen.queryByText('Junk')).not.toBeInTheDocument();
    expect(screen.getByText('Pinned')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /All notes/ })).toHaveTextContent('2');
    expect(screen.getByRole('button', { name: /Trash/ })).toHaveTextContent('1');
  });

  it('filters live as you search, and shows an empty state', async () => {
    await renderPage();
    await userEvent.type(screen.getByLabelText('Search notes'), 'milk');
    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(screen.queryByText('Ideas')).not.toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('Search notes'));
    await userEvent.type(screen.getByLabelText('Search notes'), 'zzz');
    expect(await screen.findByText(/No notes match/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.getByText('Ideas')).toBeInTheDocument();
  });

  it('switches between grid and list layouts', async () => {
    await renderPage();
    expect(document.querySelector('.notes')).toHaveAttribute('data-layout', 'grid');
    await userEvent.click(screen.getByRole('button', { name: 'List view' }));
    expect(screen.getByRole('button', { name: 'List view' })).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('.notes')).toHaveAttribute('data-layout', 'list');
  });

  it('shows favorites, archive and tag-filtered views', async () => {
    await renderPage();
    await userEvent.click(screen.getByRole('button', { name: /Favorites/ }));
    expect(screen.getByText('Ideas')).toBeInTheDocument();
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument();
    const folders = within(screen.getByRole('navigation', { name: 'Folders' }));
    await userEvent.click(folders.getByRole('button', { name: /Archive/ }));
    expect(await screen.findByText('Old plan')).toBeInTheDocument();
    await userEvent.click(folders.getByRole('button', { name: /All notes/ }));
    await userEvent.click(screen.getByRole('button', { name: /^work/ }));
    expect(screen.getByText('Ideas')).toBeInTheDocument();
    expect(screen.queryByText('Groceries')).not.toBeInTheDocument();
  });

  it('pins a note through the API', async () => {
    await renderPage();
    await userEvent.click(within(card('Ideas')).getByRole('button', { name: 'Pin note' }));
    expect(notesApi.patchNote).toHaveBeenCalledWith(2, { is_pinned: true });
  });

  it('moves a note to trash, then undoes it', async () => {
    await renderPage();
    await userEvent.click(within(card('Ideas')).getByRole('button', { name: 'Move to trash' }));
    await waitFor(() => expect(screen.queryByText('Ideas')).not.toBeInTheDocument());
    expect(notesApi.patchNote).toHaveBeenCalledWith(2, { trashed: true });
    expect(screen.getByRole('status')).toHaveTextContent('Moved to Trash');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(notesApi.patchNote).toHaveBeenCalledWith(2, { trashed: false });
    expect(await screen.findByText('Ideas')).toBeInTheDocument();
  });

  it('deletes forever from the trash after confirming', async () => {
    notesApi.deleteNote.mockResolvedValue();
    await renderPage();
    await userEvent.click(screen.getByRole('button', { name: /Trash/ }));
    await userEvent.click(within(await screen.findByText('Junk').then((el) => el.closest('article'))).getByRole('button', { name: 'Delete forever' }));
    await waitFor(() => expect(notesApi.deleteNote).toHaveBeenCalledWith(4));
    await waitFor(() => expect(screen.queryByText('Junk')).not.toBeInTheDocument());
  });

  it('creates a note with colour and tags from the editor modal', async () => {
    notesApi.createNote.mockResolvedValue({ ...base, id: 99, title: 'Fresh', content: 'Hello', color: 'sun', tags: ['urgent'], updated_at: new Date().toISOString() });
    await renderPage();
    await userEvent.click(screen.getAllByRole('button', { name: /new note/i })[0]);
    const dialog = screen.getByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save note' }));
    expect(within(dialog).getByText('Add a title before saving.')).toBeInTheDocument();
    await userEvent.type(within(dialog).getByLabelText('Note title'), 'Fresh');
    await userEvent.type(within(dialog).getByLabelText('Body'), 'Hello');
    await userEvent.type(within(dialog).getByLabelText('Add tag'), 'Urgent{Enter}');
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Sun' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save note' }));
    expect(notesApi.createNote).toHaveBeenCalledWith({ title: 'Fresh', content: 'Hello', color: 'sun', tags: ['urgent'] });
    expect(await screen.findByText('Fresh')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('edits an existing note', async () => {
    notesApi.updateNote.mockResolvedValue({ ...fixtures()[1], title: 'Ideas v2' });
    await renderPage();
    await userEvent.click(screen.getByText('Ideas'));
    const title = within(screen.getByRole('dialog')).getByLabelText('Note title');
    expect(title).toHaveValue('Ideas');
    await userEvent.type(title, ' v2');
    await userEvent.click(screen.getByRole('button', { name: 'Save note' }));
    expect(notesApi.updateNote).toHaveBeenCalledWith(2, expect.objectContaining({ title: 'Ideas v2' }));
    expect(await screen.findByText('Ideas v2')).toBeInTheDocument();
  });

  it('asks before discarding unsaved changes', async () => {
    await renderPage();
    await userEvent.click(screen.getAllByRole('button', { name: /new note/i })[0]);
    await userEvent.type(screen.getByLabelText('Note title'), 'Draft');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText('Discard your changes?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the editor with the n shortcut', async () => {
    await renderPage();
    await userEvent.keyboard('n');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('collapses and expands the sidebar', async () => {
    await renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the profile menu and logs out', async () => {
    await renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }));
    expect(screen.getByText('s@s.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: /Log out/ }));
    expect(logout).toHaveBeenCalled();
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'));
  });

  it('shows an error with a retry when loading fails', async () => {
    notesApi.fetchNotes.mockRejectedValueOnce({ response: { data: { message: 'Boom' } } });
    render(<MemoryRouter><Dashboard /></MemoryRouter>);
    expect(await screen.findByRole('alert')).toHaveTextContent('Boom');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Groceries')).toBeInTheDocument();
  });
});
