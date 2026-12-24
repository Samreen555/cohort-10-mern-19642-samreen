process.env.NODE_ENV = 'test';
const { expect } = require('chai');
const sinon = require('sinon');
const noteRepo = require('../../src/repositories/note.repository');
const notesService = require('../../src/services/notes.service');

describe('notes.service', () => {
  afterEach(() => sinon.restore());

  it('lists notes for the user', async () => {
    const stub = sinon.stub(noteRepo, 'findAllByUser').resolves([{ id: 1 }]);
    const notes = await notesService.list(5, 'abc');
    expect(notes).to.have.length(1);
    expect(stub.calledWith(5, 'abc')).to.equal(true);
  });

  it('getOne throws 404 for a note owned by someone else', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves(null);
    try {
      await notesService.getOne(1, 2);
      throw new Error('should have thrown');
    } catch (err) {
      expect(err.statusCode).to.equal(404);
    }
  });

  it('create sanitizes HTML content', async () => {
    const createStub = sinon.stub(noteRepo, 'create').resolves(10);
    sinon.stub(noteRepo, 'findByIdAndUser').resolves({ id: 10 });
    await notesService.create(1, { title: 'T', content: '<p>hi</p><script>alert(1)</script>' });
    expect(createStub.firstCall.args[1].content).to.equal('<p>hi</p>');
  });

  it('update throws 404 when the note does not belong to the user', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves(null);
    try {
      await notesService.update(1, 2, { title: 'x', content: '' });
      throw new Error('should have thrown');
    } catch (err) {
      expect(err.statusCode).to.equal(404);
    }
  });

  it('update saves and returns the note', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves({ id: 1, title: 'x' });
    const upd = sinon.stub(noteRepo, 'update').resolves(true);
    const note = await notesService.update(1, 2, { title: 'x', content: '<b>a</b>' });
    expect(upd.calledOnce).to.equal(true);
    expect(note.id).to.equal(1);
  });

  it('remove throws 404 when nothing was deleted', async () => {
    sinon.stub(noteRepo, 'remove').resolves(false);
    try {
      await notesService.remove(1, 2);
      throw new Error('should have thrown');
    } catch (err) {
      expect(err.statusCode).to.equal(404);
    }
  });

  it('remove succeeds when the note exists', async () => {
    sinon.stub(noteRepo, 'remove').resolves(true);
    await notesService.remove(1, 2);
  });

  it('create normalizes tags (trim, lowercase, dedupe)', async () => {
    const createStub = sinon.stub(noteRepo, 'create').resolves(11);
    sinon.stub(noteRepo, 'findByIdAndUser').resolves({ id: 11 });
    await notesService.create(1, { title: 'T', content: '', color: 'sun', tags: [' Work ', 'work', 'Ideas'] });
    expect(createStub.firstCall.args[1].tags).to.deep.equal(['work', 'ideas']);
  });

  it('patch trashing sets deleted_at and unpins', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves({ id: 1 });
    const patchStub = sinon.stub(noteRepo, 'patch').resolves(true);
    await notesService.patch(1, 2, { trashed: true });
    const fields = patchStub.firstCall.args[2];
    expect(fields.deleted_at).to.be.a('string');
    expect(fields.is_pinned).to.equal(false);
    expect(fields).to.not.have.property('trashed');
  });

  it('patch restoring clears deleted_at', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves({ id: 1 });
    const patchStub = sinon.stub(noteRepo, 'patch').resolves(true);
    await notesService.patch(1, 2, { trashed: false, is_favorite: true });
    expect(patchStub.firstCall.args[2]).to.deep.equal({ deleted_at: null, is_favorite: true });
  });

  it('patch throws 404 for a note owned by someone else', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves(null);
    try {
      await notesService.patch(1, 2, { is_pinned: true });
      throw new Error('should have thrown');
    } catch (err) {
      expect(err.statusCode).to.equal(404);
    }
  });

  it('exportAll skips trashed notes and strips ids', async () => {
    sinon.stub(noteRepo, 'findAllByUser').resolves([
      { id: 1, user_id: 9, title: 'Keep', content: '<p>a</p>', color: 'sun', tags: ['x'], is_favorite: true, is_pinned: false, is_archived: false, deleted_at: null, created_at: 'c', updated_at: 'u' },
      { id: 2, user_id: 9, title: 'Gone', content: '', deleted_at: '2026-01-01' },
    ]);
    const file = await notesService.exportAll(9);
    expect(file).to.include({ app: 'notes-app', version: 1 });
    expect(file.notes).to.have.length(1);
    expect(file.notes[0]).to.include({ title: 'Keep', color: 'sun', is_favorite: true });
    expect(file.notes[0]).to.not.have.property('id');
    expect(file.notes[0]).to.not.have.property('user_id');
  });

  it('importMany creates notes, sanitizes HTML and applies only true flags', async () => {
    const createStub = sinon.stub(noteRepo, 'create');
    createStub.onCall(0).resolves(10);
    createStub.onCall(1).resolves(11);
    const patchStub = sinon.stub(noteRepo, 'patch').resolves(true);
    const count = await notesService.importMany(5, [
      { title: 'A', content: '<p>x</p><script>bad()</script>', color: 'mint', tags: [' Work ', 'work'], is_favorite: true },
      { title: 'B', content: '', color: 'none', tags: [] },
    ]);
    expect(count).to.equal(2);
    expect(createStub.firstCall.args[1]).to.deep.include({ content: '<p>x</p>', tags: ['work'] });
    expect(patchStub.calledOnce).to.equal(true);
    expect(patchStub.firstCall.args).to.deep.equal([10, 5, { is_favorite: true }]);
  });
});
