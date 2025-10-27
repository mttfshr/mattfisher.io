/**
 * Unit tests for slug generator
 * Spec: 010-multi-type-creative-work
 * Task: T010-002
 */

import { describe, it, expect } from 'vitest';
import { generateSlug } from '../../docs/.vitepress/utils/slug.js';

describe('generateSlug', () => {
  it('converts title to lowercase slug', () => {
    expect(generateSlug('My Video Title')).toBe('my-video-title');
    expect(generateSlug('HELLO WORLD')).toBe('hello-world');
  });
  
  it('handles duplicates with counter', () => {
    expect(generateSlug('test', ['test'])).toBe('test-2');
    expect(generateSlug('test', ['test', 'test-2'])).toBe('test-3');
    expect(generateSlug('test', ['test', 'test-2', 'test-3'])).toBe('test-4');
  });
  
  it('removes special characters', () => {
    expect(generateSlug('Hello! World?')).toBe('hello-world');
    expect(generateSlug('Test@#$%^&*()Title')).toBe('test-title');
    expect(generateSlug('one & two')).toBe('one-two');
  });
  
  it('limits length to 50 characters', () => {
    const longTitle = 'a'.repeat(100);
    const slug = generateSlug(longTitle);
    expect(slug.length).toBeLessThanOrEqual(50);
  });
  
  it('trims hyphens from start and end', () => {
    expect(generateSlug('---test---')).toBe('test');
    expect(generateSlug('   spaces   ')).toBe('spaces');
  });
  
  it('handles empty strings', () => {
    expect(generateSlug('')).toBe('');
  });
  
  it('handles multiple consecutive spaces/special chars', () => {
    expect(generateSlug('hello    world!!!')).toBe('hello-world');
    expect(generateSlug('test---another---test')).toBe('test-another-test');
  });
  
  it('preserves numbers', () => {
    expect(generateSlug('Video 123')).toBe('video-123');
    expect(generateSlug('2024 Performance')).toBe('2024-performance');
  });
});
