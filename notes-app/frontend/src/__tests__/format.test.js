import { formatTime, hashString, htmlToText, tagColor } from '../utils/format';

describe('format utils', () => {
  it('turns HTML into spaced plain text and decodes entities', () => {
    expect(htmlToText('<p>Milk</p><p>Eggs &amp; bread</p>')).toBe('Milk Eggs & bread');
    expect(htmlToText('')).toBe('');
  });

  it('formats relative times', () => {
    const now = new Date('2026-12-21T12:00:00Z').getTime();
    expect(formatTime('2026-12-21T11:59:40Z', now)).toBe('Just now');
    expect(formatTime('2026-12-21T11:15:00Z', now)).toBe('45m ago');
    expect(formatTime('2026-12-21T07:00:00Z', now)).toBe('5h ago');
    expect(formatTime('2026-12-18T12:00:00Z', now)).toBe('3d ago');
    expect(formatTime('2026-11-01T12:00:00Z', now)).toMatch(/Nov/);
    expect(formatTime('nonsense', now)).toBe('');
  });

  it('hashes strings and colours tags consistently', () => {
    expect(hashString('abc')).toBe(hashString('abc'));
    expect(tagColor('work')).toBe(tagColor('work'));
    expect(tagColor('work')).toMatch(/^#/);
  });
});
