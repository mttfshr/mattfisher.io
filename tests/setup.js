/**
 * Test Setup File
 * 
 * Runs before each test file to configure global test environment.
 */

// Setup DOM mocking for tests
import { beforeAll, afterAll } from 'vitest';

// No cleanup needed since we're not using testing-library

// Global test setup
beforeAll(() => {
  // Set test environment variable
  process.env.NODE_ENV = 'test';
});

// Global test teardown
afterAll(() => {
  // Cleanup any global resources
});

// Mock window.matchMedia for tests that use media queries
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {}, // deprecated
    removeListener: () => {}, // deprecated
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Mock IntersectionObserver for tests that use it
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
};

// Add any other global mocks or configuration here
