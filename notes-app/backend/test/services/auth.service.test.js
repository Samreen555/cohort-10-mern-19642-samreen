process.env.NODE_ENV = 'test';
const { expect } = require('chai');
const sinon = require('sinon');
const bcrypt = require('bcrypt');
const userRepo = require('../../src/repositories/user.repository');
const authService = require('../../src/services/auth.service');

describe('auth.service', () => {
  afterEach(() => sinon.restore());

  describe('signup', () => {
    it('creates a user and returns a token', async () => {
      sinon.stub(userRepo, 'findByEmail').resolves(null);
      sinon.stub(userRepo, 'create').resolves({ id: 1, name: 'A', email: 'a@a.com' });
      const res = await authService.signup({ name: 'A', email: 'a@a.com', password: 'secret1' });
      expect(res.user.id).to.equal(1);
      expect(res.token).to.be.a('string');
    });

    it('rejects a duplicate email with 409', async () => {
      sinon.stub(userRepo, 'findByEmail').resolves({ id: 1 });
      try {
        await authService.signup({ name: 'A', email: 'a@a.com', password: 'secret1' });
        throw new Error('should have thrown');
      } catch (err) {
        expect(err.statusCode).to.equal(409);
      }
    });
  });

  describe('login', () => {
    it('returns a token for valid credentials', async () => {
      const hash = await bcrypt.hash('secret1', 4);
      sinon.stub(userRepo, 'findByEmail').resolves({ id: 2, name: 'B', email: 'b@b.com', password_hash: hash });
      const res = await authService.login({ email: 'b@b.com', password: 'secret1' });
      expect(res.token).to.be.a('string');
      expect(res.user).to.not.have.property('password_hash');
    });

    it('rejects a wrong password with 401', async () => {
      const hash = await bcrypt.hash('secret1', 4);
      sinon.stub(userRepo, 'findByEmail').resolves({ id: 2, password_hash: hash });
      try {
        await authService.login({ email: 'b@b.com', password: 'wrong' });
        throw new Error('should have thrown');
      } catch (err) {
        expect(err.statusCode).to.equal(401);
      }
    });

    it('rejects an unknown user with 401', async () => {
      sinon.stub(userRepo, 'findByEmail').resolves(null);
      try {
        await authService.login({ email: 'x@x.com', password: 'secret1' });
        throw new Error('should have thrown');
      } catch (err) {
        expect(err.statusCode).to.equal(401);
      }
    });
  });

  describe('getProfile', () => {
    it('throws 404 when the user is missing', async () => {
      sinon.stub(userRepo, 'findById').resolves(null);
      try {
        await authService.getProfile(99);
        throw new Error('should have thrown');
      } catch (err) {
        expect(err.statusCode).to.equal(404);
      }
    });
  });
});
