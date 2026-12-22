process.env.NODE_ENV = 'test';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { expect } = require('chai');
const userRepo = require('../../src/repositories/user.repository');
const noteRepo = require('../../src/repositories/note.repository');

describe('JSON store repositories', () => {
  let dir;
  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notes-'));
    process.env.DATA_FILE = path.join(dir, 'db.json');
  });
  after(() => {
    delete process.env.DATA_FILE;
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('creates and finds users', async () => {
    const u = await userRepo.create({ name: 'A', email: 'a@a.com', passwordHash: 'h' });
    expect((await userRepo.findByEmail('a@a.com')).id).to.equal(u.id);
    expect(await userRepo.findById(u.id)).to.not.have.property('password_hash');
    expect(await userRepo.findById(999)).to.equal(null);
  });

  it('creates notes with defaults, scoped per user', async () => {
    const id = await noteRepo.create(1, { title: 'Hello', content: '<p>x</p>' });
    const note = await noteRepo.findByIdAndUser(id, 1);
    expect(note).to.include({ color: 'none', is_favorite: false, is_archived: false, deleted_at: null });
    expect(note.tags).to.deep.equal([]);
    expect(await noteRepo.findByIdAndUser(id, 2)).to.equal(null);
  });

  it('updates, patches and searches notes', async () => {
    const id = await noteRepo.create(3, { title: 'Alpha', content: 'body', tags: ['work'] });
    expect(await noteRepo.update(id, 3, { title: 'Beta', content: 'body', color: 'sun', tags: ['home'] })).to.equal(true);
    expect(await noteRepo.patch(id, 3, { is_pinned: true, nope: 1 })).to.equal(true);
    const note = await noteRepo.findByIdAndUser(id, 3);
    expect(note).to.include({ title: 'Beta', color: 'sun', is_pinned: true });
    expect(note).to.not.have.property('nope');
    expect(await noteRepo.findAllByUser(3, 'home')).to.have.length(1);
    expect(await noteRepo.findAllByUser(3, 'zzz')).to.have.length(0);
    expect(await noteRepo.patch(999, 3, { is_pinned: true })).to.equal(false);
    expect(await noteRepo.update(999, 3, { title: 'x', content: '' })).to.equal(false);
  });

  it('removes notes', async () => {
    const id = await noteRepo.create(4, { title: 'Bye', content: '' });
    expect(await noteRepo.remove(id, 4)).to.equal(true);
    expect(await noteRepo.remove(id, 4)).to.equal(false);
  });
});
