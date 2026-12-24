process.env.NODE_ENV = 'test';
const request = require('supertest');
const { expect } = require('chai');
const sinon = require('sinon');
const jwt = require('jsonwebtoken');
const app = require('../../src/app');
const userRepo = require('../../src/repositories/user.repository');
const noteRepo = require('../../src/repositories/note.repository');
const { jwtSecret } = require('../../src/config/env');

const token = jwt.sign({ id: 1, email: 'a@a.com' }, jwtSecret);

describe('API integration', () => {
  afterEach(() => sinon.restore());

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).to.equal(200);
  });

  it('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).to.equal(404);
    expect(res.body.success).to.equal(false);
  });

  it('notes require authentication', async () => {
    const res = await request(app).get('/api/notes');
    expect(res.status).to.equal(401);
  });

  it('signup validates the body', async () => {
    const res = await request(app).post('/api/auth/signup').send({ email: 'bad' });
    expect(res.status).to.equal(400);
  });

  it('signup succeeds', async () => {
    sinon.stub(userRepo, 'findByEmail').resolves(null);
    sinon.stub(userRepo, 'create').resolves({ id: 1, name: 'A', email: 'a@a.com' });
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ name: 'A', email: 'a@a.com', password: 'secret1' });
    expect(res.status).to.equal(201);
    expect(res.body.token).to.be.a('string');
  });

  it('lists notes for an authenticated user', async () => {
    sinon.stub(noteRepo, 'findAllByUser').resolves([{ id: 1, title: 'x' }]);
    const res = await request(app).get('/api/notes').set('Authorization', `Bearer ${token}`);
    expect(res.status).to.equal(200);
    expect(res.body.notes).to.have.length(1);
  });

  it('returns 404 for a note that is not the user\'s', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves(null);
    const res = await request(app).get('/api/notes/99').set('Authorization', `Bearer ${token}`);
    expect(res.status).to.equal(404);
  });

  it('hides internal errors behind a 500 message', async () => {
    sinon.stub(noteRepo, 'findAllByUser').rejects(new Error('db exploded'));
    const res = await request(app).get('/api/notes').set('Authorization', `Bearer ${token}`);
    expect(res.status).to.equal(500);
    expect(res.body.message).to.equal('Internal server error');
  });

  it('PATCH updates flags on a note', async () => {
    sinon.stub(noteRepo, 'findByIdAndUser').resolves({ id: 1, is_favorite: true });
    sinon.stub(noteRepo, 'patch').resolves(true);
    const res = await request(app)
      .patch('/api/notes/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ is_favorite: true });
    expect(res.status).to.equal(200);
    expect(res.body.note.is_favorite).to.equal(true);
  });

  it('PATCH rejects an empty body and unknown colours', async () => {
    const empty = await request(app).patch('/api/notes/1').set('Authorization', `Bearer ${token}`).send({});
    const badColor = await request(app).patch('/api/notes/1').set('Authorization', `Bearer ${token}`).send({ color: 'neon' });
    expect(empty.status).to.equal(400);
    expect(empty.body.message).to.match(/at least one field/);
    expect(badColor.status).to.equal(400);
  });

  it('GET /api/notes/export returns a downloadable file (not treated as an id)', async () => {
    sinon.stub(noteRepo, 'findAllByUser').resolves([{ id: 1, title: 'A', content: '', tags: [], deleted_at: null }]);
    const res = await request(app).get('/api/notes/export').set('Authorization', `Bearer ${token}`);
    expect(res.status).to.equal(200);
    expect(res.headers['content-disposition']).to.match(/attachment; filename="notes-export-/);
    expect(res.body.notes).to.have.length(1);
  });

  it('POST /api/notes/import imports notes', async () => {
    sinon.stub(noteRepo, 'create').resolves(1);
    sinon.stub(noteRepo, 'patch').resolves(true);
    const res = await request(app)
      .post('/api/notes/import')
      .set('Authorization', `Bearer ${token}`)
      .send({ notes: [{ title: 'Imported', content: '<p>x</p>', is_pinned: true }] });
    expect(res.status).to.equal(201);
    expect(res.body.imported).to.equal(1);
  });

  it('POST /api/notes/import rejects invalid files', async () => {
    const empty = await request(app).post('/api/notes/import').set('Authorization', `Bearer ${token}`).send({ notes: [] });
    const noTitle = await request(app).post('/api/notes/import').set('Authorization', `Bearer ${token}`).send({ notes: [{ content: 'x' }] });
    expect(empty.status).to.equal(400);
    expect(noTitle.status).to.equal(400);
  });
});
