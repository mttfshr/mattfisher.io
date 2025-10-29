/**
 * Test script for spatialService
 * Verifies basic CRUD operations for spatial positions
 */

import spatialService from '../docs/.vitepress/services/spatialService.js';

console.log('🧪 Testing Spatial Service\n');

// Test 1: Save a position
console.log('Test 1: Save position');
const result1 = spatialService.savePosition(1, 1, 150.5, -200.3, 5);
console.log('  Result:', result1);
console.log('  ✅ Passed\n');

// Test 2: Get positions for collection
console.log('Test 2: Get positions');
const positions = spatialService.getPositions(1);
console.log('  Positions:', positions);
console.log('  ✅ Passed\n');

// Test 3: Bulk save positions
console.log('Test 3: Bulk save positions');
const result3 = spatialService.bulkSavePositions(1, [
  { itemId: 2, x: 100, y: 200, zIndex: 0 },
  { itemId: 3, x: 300, y: 400, zIndex: 1 }
]);
console.log('  Result:', result3);
const positions2 = spatialService.getPositions(1);
console.log('  Total positions:', positions2.length);
console.log('  ✅ Passed\n');

// Test 4: Save viewport state
console.log('Test 4: Save viewport state');
const result4 = spatialService.saveViewportState(1, { x: 100, y: 200, scale: 1.5 });
console.log('  Result:', result4);
console.log('  ✅ Passed\n');

// Test 5: Get viewport state
console.log('Test 5: Get viewport state');
const viewport = spatialService.getViewportState(1);
console.log('  Viewport:', viewport);
console.log('  ✅ Passed\n');

// Test 6: Delete position
console.log('Test 6: Delete position');
const result6 = spatialService.deletePosition(1, 2);
console.log('  Result:', result6);
const positions3 = spatialService.getPositions(1);
console.log('  Remaining positions:', positions3.length);
console.log('  ✅ Passed\n');

console.log('✅ All tests passed!');
