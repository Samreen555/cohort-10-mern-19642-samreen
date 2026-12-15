import '@testing-library/jest-dom';

const originalWarn = console.warn;
beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((msg, ...rest) => {
    if (typeof msg === 'string' && msg.includes('React Router Future Flag')) return;
    originalWarn(msg, ...rest);
  });
});
