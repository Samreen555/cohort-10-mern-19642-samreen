process.env.NODE_ENV = 'test';
const { expect } = require('chai');
const sinon = require('sinon');
const notesService = require('../../src/services/notes.service');
const ctrl = require('../../src/controllers/notes.controller');

const mockRes = () => {
  const res = {};
  res.status = sinon.stub().returns(res);
  res.json = sinon.stub().returns(res);
  return res;
};

describe('notes.controller', () => {
  afterEach(() => sinon.restore());

  it('list returns notes', async () => {
    sinon.stub(notesService, 'list').resolves([{ id: 1 }]);
    const res = mockRes();
    await ctrl.list({ user: { id: 1 }, query: {} }, res);
    expect(res.json.firstCall.args[0].notes).to.have.length(1);
  });

  it('create responds with 201', async () => {
    sinon.stub(notesService, 'create').resolves({ id: 3 });
    const res = mockRes();
    await ctrl.create({ user: { id: 1 }, body: { title: 't' } }, res);
    expect(res.status.calledWith(201)).to.equal(true);
  });

  it('getOne passes a numeric id', async () => {
    const stub = sinon.stub(notesService, 'getOne').resolves({ id: 4 });
    await ctrl.getOne({ user: { id: 1 }, params: { id: '4' } }, mockRes());
    expect(stub.calledWith(4, 1)).to.equal(true);
  });

  it('update and remove respond with success', async () => {
    sinon.stub(notesService, 'update').resolves({ id: 4 });
    sinon.stub(notesService, 'remove').resolves();
    const r1 = mockRes();
    const r2 = mockRes();
    await ctrl.update({ user: { id: 1 }, params: { id: '4' }, body: {} }, r1);
    await ctrl.remove({ user: { id: 1 }, params: { id: '4' } }, r2);
    expect(r1.json.firstCall.args[0].success).to.equal(true);
    expect(r2.json.firstCall.args[0].success).to.equal(true);
  });

  it('patch responds with the updated note', async () => {
    sinon.stub(notesService, 'patch').resolves({ id: 4, is_pinned: true });
    const res = mockRes();
    await ctrl.patch({ user: { id: 1 }, params: { id: '4' }, body: { is_pinned: true } }, res);
    expect(res.json.firstCall.args[0].note.is_pinned).to.equal(true);
  });
});
