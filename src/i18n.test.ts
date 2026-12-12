import { describe, expect, it } from 'vitest';
import { STRINGS, dir } from './i18n';

describe('i18n', () => {
  it('has matching keys in both languages', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.ar).sort());
  });
  it('rtl only for Arabic', () => {
    expect(dir('ar')).toBe('rtl');
    expect(dir('en')).toBe('ltr');
  });
});
