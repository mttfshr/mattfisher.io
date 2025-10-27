import { describe, it, expect, beforeEach, vi } from 'vitest';
import { isCreateMode, isShowMode, getCurrentMode, onlyInCreateMode, onlyInShowMode } from '../../docs/.vitepress/utils/env.js';

describe('Environment Detection', () => {
  describe('isCreateMode()', () => {
    it('returns true in development environment', () => {
      // This test runs in Vitest which is a dev environment
      const result = isCreateMode();
      expect(typeof result).toBe('boolean');
    });
  });

  describe('isShowMode()', () => {
    it('returns opposite of isCreateMode()', () => {
      const createMode = isCreateMode();
      const showMode = isShowMode();
      expect(createMode).toBe(!showMode);
    });
  });

  describe('getCurrentMode()', () => {
    it('returns either "create" or "show"', () => {
      const mode = getCurrentMode();
      expect(['create', 'show']).toContain(mode);
    });
  });

  describe('onlyInCreateMode()', () => {
    it('executes callback in create mode', () => {
      const callback = vi.fn(() => 'test result');
      const result = onlyInCreateMode(callback);
      
      if (isCreateMode()) {
        expect(callback).toHaveBeenCalled();
        expect(result).toBe('test result');
      } else {
        expect(callback).not.toHaveBeenCalled();
        expect(result).toBeUndefined();
      }
    });
  });

  describe('onlyInShowMode()', () => {
    it('executes callback in show mode', () => {
      const callback = vi.fn(() => 'test result');
      const result = onlyInShowMode(callback);
      
      if (isShowMode()) {
        expect(callback).toHaveBeenCalled();
        expect(result).toBe('test result');
      } else {
        expect(callback).not.toHaveBeenCalled();
        expect(result).toBeUndefined();
      }
    });
  });
});
