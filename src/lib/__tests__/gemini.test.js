import { describe, it, expect } from 'vitest';
import { cleanJson, describeAiError } from '@/lib/gemini';

describe('cleanJson', () => {
  it('strips ```json fences', () => {
    expect(cleanJson('```json\n{"a":1}\n```')).toBe('{"a":1}');
  });
  it('strips bare ``` fences', () => {
    expect(cleanJson('```\n{"a":1}\n```')).toBe('{"a":1}');
  });
  it('passes through already-clean JSON', () => {
    expect(cleanJson('{"a":1}')).toBe('{"a":1}');
  });
});

describe('describeAiError', () => {
  it('gives a network-specific message for TypeError (fetch failure)', () => {
    expect(describeAiError(new TypeError('Failed to fetch'))).toMatch(/Network error/i);
  });
  it('passes through a real Error message', () => {
    expect(describeAiError(new Error('Invalid API key.'))).toBe('Invalid API key.');
  });
  it('falls back for non-Error throws', () => {
    expect(describeAiError('weird string throw')).toMatch(/Something went wrong/i);
  });
});
