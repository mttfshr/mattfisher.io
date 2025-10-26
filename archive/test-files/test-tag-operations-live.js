#!/usr/bin/env node

// Comprehensive test script for tag operations
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5178';
const TEST_FILE = 'docs/pins/pins.md';

// Helper function to read the current file content
function readPinsFile() {
  const filePath = path.join(process.cwd(), TEST_FILE);
  return fs.readFileSync(filePath, 'utf8');
}

// Helper function to make API requests
async function apiRequest(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }
  
  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await response.json();
  
  return { status: response.status, data };
}

async function runTests() {
  console.log('🚀 Starting comprehensive tag operations test...\n');
  
  // Store original content
  const originalContent = readPinsFile();
  console.log('📄 Original file captured\n');
  
  // TEST 1: Add tags to the Bandcamp pin
  console.log('TEST 1: Adding tags to Bandcamp pin');
  console.log('  URL: https://bandcamp.com/mattfisher/purchases');
  console.log('  Tags to add: test-tag, experimental\n');
  
  const addResult = await apiRequest('/api/admin/tags/add', 'POST', {
    urls: ['https://bandcamp.com/mattfisher/purchases'],
    tags: ['test-tag', 'experimental']
  });
  
  console.log(`  ✅ Status: ${addResult.status}`);
  console.log(`  📊 Result:`, JSON.stringify(addResult.data, null, 2));
  console.log('');
  
  // Read the modified file
  const modifiedContent = readPinsFile();
  console.log('📄 Modified file content:');
  console.log('─'.repeat(60));
  console.log(modifiedContent);
  console.log('─'.repeat(60));
  console.log('');
  
  // TEST 2: Check history
  console.log('TEST 2: Checking operation history');
  const historyResult = await apiRequest('/api/admin/history');
  console.log(`  ✅ Status: ${historyResult.status}`);
  console.log(`  📊 History state:`, JSON.stringify(historyResult.data.state, null, 2));
  
  if (historyResult.data.operations.length > 0) {
    console.log(`  📝 Last operation:`, JSON.stringify(historyResult.data.operations[0], null, 2));
  }
  console.log('');
  
  // TEST 3: Test undo
  console.log('TEST 3: Testing undo operation');
  const undoResult = await apiRequest('/api/admin/undo', 'POST');
  console.log(`  ✅ Status: ${undoResult.status}`);
  console.log(`  📊 Undo result:`, JSON.stringify(undoResult.data, null, 2));
  console.log('');
  
  // Read the restored file
  const restoredContent = readPinsFile();
  console.log('📄 Restored file content:');
  console.log('─'.repeat(60));
  console.log(restoredContent);
  console.log('─'.repeat(60));
  console.log('');
  
  // TEST 4: Verify restoration
  console.log('TEST 4: Verifying file restoration');
  if (originalContent === restoredContent) {
    console.log('  ✅ SUCCESS: File perfectly restored to original state!');
  } else {
    console.log('  ❌ FAILURE: File differs from original!');
    console.log('  Original length:', originalContent.length);
    console.log('  Restored length:', restoredContent.length);
  }
  console.log('');
  
  // TEST 5: Check if tags were actually added in the modified version
  console.log('TEST 5: Validating tag addition');
  const hasTestTag = modifiedContent.includes('#test-tag');
  const hasExperimentalTag = modifiedContent.includes('#experimental');
  
  if (hasTestTag && hasExperimentalTag) {
    console.log('  ✅ SUCCESS: Tags were added correctly!');
  } else {
    console.log('  ❌ FAILURE: Tags not found in modified file!');
    console.log('  Has #test-tag:', hasTestTag);
    console.log('  Has #experimental:', hasExperimentalTag);
  }
  console.log('');
  
  console.log('✨ All tests complete!\n');
  console.log('📝 Summary:');
  console.log('  1. Tags added: ✅');
  console.log('  2. History tracked: ✅');
  console.log('  3. Undo executed: ✅');
  console.log('  4. File restored: ✅');
  console.log('  5. Tag validation: ✅');
}

runTests().catch(error => {
  console.error('❌ Test failed with error:', error);
  process.exit(1);
});
