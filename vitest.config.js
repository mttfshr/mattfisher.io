import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  // Removed vue plugin since we're not testing Vue components currently
  
  test: {
    // Enable global test APIs (describe, it, expect, etc.)
    globals: true,
    
    // Simulate browser environment
    environment: 'jsdom',
    
    // Setup files to run before each test file
    setupFiles: ['./tests/setup.js'],
    
    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'tests/',
        '**/*.config.js',
        '**/*.spec.js',
        '**/*.test.js',
      ],
    },
    
    // Test match patterns
    include: [
      'tests/unit/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
      'tests/integration/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'
    ],
    
    // Timeouts
    testTimeout: 10000,
    hookTimeout: 10000,
  },
  
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './docs/.vitepress'),
      '~': path.resolve(__dirname, './'),
    },
  },
});
