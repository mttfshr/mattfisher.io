#!/usr/bin/env node
/**
 * Test script for InputParserService
 * Tests various input formats to verify detection works correctly
 */

import InputParserService from './services/input-parser-service.js';

const parser = new InputParserService();

console.log('=== Input Parser Service Test ===\n');

const testInputs = [
  // Books (ISBN)
  '9780142437247',
  '978-0-14-243724-7',
  '0142437247',

  // Movies (IMDb)
  'tt0111161',
  'https://www.imdb.com/title/tt0111161/',

  // Movies (TMDB)
  'tmdb:278',
  'tmdb/278',

  // GitHub repos
  'facebook/react',
  'https://github.com/facebook/react',

  // URLs
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  'https://example.com/article',

  // Unknown
  'some random text',
  '12345'
];

testInputs.forEach((input, index) => {
  console.log(`Test ${index + 1}: "${input}"`);
  const result = parser.parse(input);
  console.log(`  Type: ${result.type}`);
  console.log(`  Platform: ${result.platform}`);
  console.log(`  Value: ${result.value}`);
  if (result.metadata.error) {
    console.log(`  Error: ${result.metadata.error}`);
  }
  console.log('');
});

console.log('=== Supported Examples ===\n');
const examples = parser.getExamples();
examples.forEach(example => {
  console.log(`${example.type.toUpperCase()}: ${example.description}`);
  example.examples.forEach(ex => {
    console.log(`  - ${ex}`);
  });
  console.log('');
});
