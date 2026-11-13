import { describe, expect, it } from 'vitest';
import { maskDocument } from './format';

describe('maskDocument', () => {
  it('masks the middle digits of a CPF, keeping the first 3 and the last 2', () => {
    expect(maskDocument('123.456.789-01')).toBe('123.***.***-01');
    expect(maskDocument('12345678901')).toBe('123.***.***-01');
  });

  it('masks the middle digits of a CNPJ, keeping the first 2 and the branch', () => {
    expect(maskDocument('12.345.678/0001-90')).toBe('12.***.***/0001-**');
    expect(maskDocument('12345678000190')).toBe('12.***.***/0001-**');
  });

  it('returns unchanged values that are not a valid CPF or CNPJ', () => {
    expect(maskDocument('')).toBe('');
    expect(maskDocument('REF-2026')).toBe('REF-2026');
    expect(maskDocument('12345')).toBe('12345');
  });
});
