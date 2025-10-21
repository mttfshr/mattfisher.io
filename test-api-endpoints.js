#!/usr/bin/env node

// Simple script to test API endpoints
const BASE_URL = 'http://localhost:5178';

async function testEndpoint(endpoint, description) {
  console.log(`\n🧪 Testing: ${description}`);
  console.log(`   URL: ${BASE_URL}${endpoint}`);
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`);
    const data = await response.json();
    
    console.log(`   ✅ Status: ${response.status}`);
    console.log(`   📄 Response:`, JSON.stringify(data, null, 2));
    
    return { success: true, data };
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

async function runTests() {
  console.log('🚀 Starting API endpoint tests...');
  console.log(`   Base URL: ${BASE_URL}`);
  
  // Test 1: History endpoint (read-only, safest)
  await testEndpoint('/api/admin/history', 'Get operation history');
  
  console.log('\n✨ Tests complete!\n');
}

runTests();
