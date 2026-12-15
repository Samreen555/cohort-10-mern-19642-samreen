import axios from 'axios';

const TOKEN_KEY = 'notes_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config && /\/auth\/(login|signup)/.test(err.config.url || '');
    if (err.response && err.response.status === 401 && !isAuthCall) {
      clearToken();
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(err);
  }
);

export const errorMessage = (err) =>
  (err.response && err.response.data && err.response.data.message) || 'Something went wrong. Try again.';

export default api;
