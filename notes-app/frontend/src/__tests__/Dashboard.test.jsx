import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import * as notesApi from '../api/notes';

jest.mock('../api/notes');

const notes = [
  { id: 1, title: 'Groceries', content: '<p>Milk and eggs</p>', updated_at: '2026-12-01T10:00:00Z' },
  { id: 2, title: 'Ideas', content: '<p>Build a notes app</p>', updated_at: '2026-12-02T10:00:00Z' },
];

const renderPage = () => render(<MemoryRouter><Dashboard /></MemoryRouter>);

describe('Dashboard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('lists the user notes', async () => {
    notesApi.fetchNotes.mockResolvedValue(notes);
    renderPage();
    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('Milk and eggs')).toBeInTheDocument();
  });

  it('shows an empty state', async () => {
    notesApi.fetchNotes.mockResolvedValue([]);
    renderPage();
    expect(await screen.findByText(/No notes yet/)).toBeInTheDocument();
  });

  it('shows an error when loading fails', async () => {
    notesApi.fetchNotes.mockRejectedValue({ response: { data: { message: 'Boom' } } });
    renderPage();
    expect(await screen.findByRole('alert')).toHaveTextContent('Boom');
  });

  it('deletes a note after confirmation', async () => {
    notesApi.fetchNotes.mockResolvedValue(notes);
    notesApi.deleteNote.mockResolvedValue();
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    renderPage();
    await screen.findByText('Groceries');
    await userEvent.click(screen.getAllByRole('button', { name: 'Delete note' })[0]);
    await waitFor(() => expect(screen.queryByText('Groceries')).not.toBeInTheDocument());
    expect(notesApi.deleteNote).toHaveBeenCalledWith(1);
  });
});
