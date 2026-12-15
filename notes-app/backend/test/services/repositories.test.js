process.env.NODE_ENV = 'test';
const { expect } = require('chai');
const sinon = require('sinon');
const pool = require('../../src/config/db');
const userRepo = require('../../src/repositories/user.repository');
const noteRepo = require('../../src/repositories/note.repository');

describe('repositories (pool stubbed)', () => {
  afterEach(() => sinon.restore());

  it('user.findByEmail returns the first row', async () => {
    sinon.stub(pool, 'query').resolves([[{ id: 1 }]]);
    expect(await userRepo.findByEmail('a@a.com')).to.deep.equal({ id: 1 });
  });

  it('user.findById returns null when empty', async () => {
    sinon.stub(pool, 'query').resolves([[]]);
    expect(await userRepo.findById(1)).to.equal(null);
  });

  it('user.create returns the inserted user', async () => {
    sinon.stub(pool, 'query').resolves([{ insertId: 7 }]);
    const u = await userRepo.create({ name: 'A', email: 'a@a.com', passwordHash: 'h' });
    expect(u.id).to.equal(7);
  });

  it('note.findAllByUser scopes by user_id (with and without search)', async () => {
    const q = sinon.stub(pool, 'query').resolves([[]]);
    await noteRepo.findAllByUser(3);
    await noteRepo.findAllByUser(3, 'x');
    expect(q.firstCall.args[1][0]).to.equal(3);
    expect(q.secondCall.args[1]).to.deep.equal([3, '%x%', '%x%']);
  });

  it('note.create / update / remove / findByIdAndUser', async () => {
    const q = sinon.stub(pool, 'query');
    q.onCall(0).resolves([{ insertId: 9 }]);
    q.onCall(1).resolves([{ affectedRows: 1 }]);
    q.onCall(2).resolves([{ affectedRows: 0 }]);
    q.onCall(3).resolves([[{ id: 1 }]]);
    expect(await noteRepo.create(1, { title: 't', content: 'c' })).to.equal(9);
    expect(await noteRepo.update(1, 1, { title: 't', content: 'c' })).to.equal(true);
    expect(await noteRepo.remove(1, 1)).to.equal(false);
    expect(await noteRepo.findByIdAndUser(1, 1)).to.deep.equal({ id: 1 });
  });
});
