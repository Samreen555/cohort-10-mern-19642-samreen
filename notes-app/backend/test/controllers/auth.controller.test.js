process.env.NODE_ENV = 'test';
const { expect } = require('chai');
const sinon = require('sinon');
const authService = require('../../src/services/auth.service');
const ctrl = require('../../src/controllers/auth.controller');

const mockRes = () => {
  const res = {};
  res.status = sinon.stub().returns(res);
  res.json = sinon.stub().returns(res);
  return res;
};

describe('auth.controller', () => {
  afterEach(() => sinon.restore());

  it('signup responds 201', async () => {
    sinon.stub(authService, 'signup').resolves({ token: 't' });
    const res = mockRes();
    await ctrl.signup({ body: {} }, res);
    expect(res.status.calledWith(201)).to.equal(true);
  });

  it('login, me and logout respond with success', async () => {
    sinon.stub(authService, 'login').resolves({ token: 't' });
    sinon.stub(authService, 'getProfile').resolves({ id: 1 });
    sinon.stub(authService, 'logout').returns();
    const [a, b, c] = [mockRes(), mockRes(), mockRes()];
    await ctrl.login({ body: {} }, a);
    await ctrl.me({ user: { id: 1 } }, b);
    await ctrl.logout({ user: { id: 1 } }, c);
    [a, b, c].forEach((r) => expect(r.json.firstCall.args[0].success).to.equal(true));
  });
});
