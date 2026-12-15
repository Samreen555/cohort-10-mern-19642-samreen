import api, { errorMessage, setToken, getToken, clearToken } from '../api/client';

describe('api client', () => {
  beforeEach(() => localStorage.clear());

  it('stores and clears the token', () => {
    setToken('abc');
    expect(getToken()).toBe('abc');
    clearToken();
    expect(getToken()).toBeNull();
  });

  it('attaches the bearer token to requests', async () => {
    setToken('abc');
    const cfg = await api.interceptors.request.handlers[0].fulfilled({ headers: {} });
    expect(cfg.headers.Authorization).toBe('Bearer abc');
  });

  it('clears the token and emits auth:logout on a 401', async () => {
    setToken('abc');
    const spy = jest.fn();
    window.addEventListener('auth:logout', spy);
    await expect(
      api.interceptors.response.handlers[0].rejected({ config: { url: '/notes' }, response: { status: 401 } })
    ).rejects.toBeDefined();
    expect(getToken()).toBeNull();
    expect(spy).toHaveBeenCalled();
  });

  it('errorMessage falls back to a generic message', () => {
    expect(errorMessage({})).toMatch(/Something went wrong/);
    expect(errorMessage({ response: { data: { message: 'Nope' } } })).toBe('Nope');
  });
});
