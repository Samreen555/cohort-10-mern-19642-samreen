import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import NoteEditorPage from '../pages/NoteEditorPage';
import * as notesApi from '../api/notes';

jest.mock('../api/notes');
jest.mock('../components/NoteEditor', () => ({ value, onChange }) => (
  <textarea aria-label="Body" value={value} onChange={(e) => onChange(e.target.value)} />
));

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/notes/new']}>
      <Routes>
        <Route path="/" element={<p>Dashboard</p>} />
        <Route path="/notes/new" element={<NoteEditorPage />} />
      </Routes>
    </MemoryRouter>
  );

describe('NoteEditorPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('requires a title', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Save note' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Add a title');
    expect(notesApi.createNote).not.toHaveBeenCalled();
  });

  it('saves a new note and returns to the dashboard', async () => {
    notesApi.createNote.mockResolvedValue({ id: 1 });
    renderPage();
    await userEvent.type(screen.getByLabelText('Note title'), 'Hello');
    await userEvent.type(screen.getByLabelText('Body'), 'World');
    await userEvent.click(screen.getByRole('button', { name: 'Save note' }));
    expect(notesApi.createNote).toHaveBeenCalledWith({ title: 'Hello', content: 'World' });
    expect(await screen.findByText('Dashboard')).toBeInTheDocument();
  });

  it('cancel returns to the dashboard without saving', async () => {
    renderPage();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(await screen.findByText('Dashboard')).toBeInTheDocument();
    expect(notesApi.createNote).not.toHaveBeenCalled();
  });
});
