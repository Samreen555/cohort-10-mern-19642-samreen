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
});
