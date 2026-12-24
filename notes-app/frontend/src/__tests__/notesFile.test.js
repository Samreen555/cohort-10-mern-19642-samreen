import { downloadJson, parseImportFile, readFileText } from '../utils/notesFile';

describe('parseImportFile', () => {
  it('accepts an export file and cleans each note', () => {
    const text = JSON.stringify({
      notes: [
        { title: '  Hello  ', content: '<p>x</p>', color: 'sun', tags: [' Work ', 'work', 'Home'], is_favorite: true, is_pinned: 'yes' },
        { title: 'B', color: 'neon' },
      ],
    });
    const { notes, skipped } = parseImportFile(text);
    expect(skipped).toBe(0);
    expect(notes[0]).toEqual({ title: 'Hello', content: '<p>x</p>', color: 'sun', tags: ['work', 'home'], is_favorite: true, is_pinned: false, is_archived: false });
    expect(notes[1].color).toBe('none');
  });

  it('accepts a bare array, names untitled notes and skips junk', () => {
    const { notes, skipped } = parseImportFile(JSON.stringify([{ content: 'body only' }, 42, null, {}]));
    expect(notes).toHaveLength(1);
    expect(notes[0].title).toBe('Untitled note');
    expect(skipped).toBe(3);
  });

  it('rejects files it cannot use, with readable messages', () => {
    expect(() => parseImportFile('nope')).toThrow('not valid JSON');
    expect(() => parseImportFile('{"a":1}')).toThrow('No notes were found');
    expect(() => parseImportFile('[]')).toThrow('no notes to import');
    const tooMany = JSON.stringify(Array.from({ length: 501 }, (_, i) => ({ title: `n${i}` })));
    expect(() => parseImportFile(tooMany)).toThrow('up to 500');
    try { parseImportFile('nope'); } catch (err) { expect(err.isFileError).toBe(true); }
  });
});

describe('file helpers', () => {
  it('reads a file as text', async () => {
    expect(await readFileText(new File(['hello'], 'a.json'))).toBe('hello');
  });

  it('downloads JSON through a temporary link', () => {
    global.URL.createObjectURL = jest.fn(() => 'blob:x');
    global.URL.revokeObjectURL = jest.fn();
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    downloadJson('out.json', { notes: [] });
    expect(click).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x');
    click.mockRestore();
  });
});
