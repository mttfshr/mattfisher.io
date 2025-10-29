#!/usr/bin/env node
/**
 * Demo script showing tag query evaluation in action
 * Run with: node scripts/demo-tag-query.js
 */

import { 
  evaluateTagQuery,
  getItemsByTagQuery,
  getCollectionBySlug,
  getAllCollections
} from '../docs/.vitepress/services/collectionService.js';

console.log('🎯 Tag Query Engine Demo\n');
console.log('=' .repeat(60));

// Demo 1: Simple tag query
console.log('\n📌 Demo 1: Simple Tag Query');
console.log('Query: Find items tagged with "music"');
const musicQuery = { type: 'tag', value: 'music' };
const musicItems = getItemsByTagQuery(musicQuery);
console.log(`✅ Found ${musicItems.length} items`);
musicItems.slice(0, 3).forEach(item => {
  const data = JSON.parse(item.data);
  console.log(`   - ${item.title} [${data.tags.join(', ')}]`);
});

// Demo 2: AND query
console.log('\n📌 Demo 2: AND Query');
console.log('Query: Find items tagged with "music" AND "live"');
const andQuery = {
  operator: 'AND',
  operands: [
    { type: 'tag', value: 'music' },
    { type: 'tag', value: 'live' }
  ]
};
const andItems = getItemsByTagQuery(andQuery);
console.log(`✅ Found ${andItems.length} items`);
andItems.forEach(item => {
  const data = JSON.parse(item.data);
  console.log(`   - ${item.title} [${data.tags.join(', ')}]`);
});

// Demo 3: OR query
console.log('\n📌 Demo 3: OR Query');
console.log('Query: Find items tagged with "modular" OR "synthesis"');
const orQuery = {
  operator: 'OR',
  operands: [
    { type: 'tag', value: 'modular' },
    { type: 'tag', value: 'synthesis' }
  ]
};
const orItems = getItemsByTagQuery(orQuery);
console.log(`✅ Found ${orItems.length} items`);
orItems.slice(0, 3).forEach(item => {
  const data = JSON.parse(item.data);
  console.log(`   - ${item.title} [${data.tags.join(', ')}]`);
});

// Demo 4: Real collections
console.log('\n📌 Demo 4: Real Collections');
const collections = getAllCollections();
console.log(`Found ${collections.length} total collections:\n`);

collections.forEach(collection => {
  const items = getItemsByTagQuery(collection.tag_query);
  const visibility = collection.public ? '🌍 Public' : '🔒 Private';
  console.log(`${visibility} ${collection.name}`);
  console.log(`   Slug: /collections/${collection.slug}`);
  console.log(`   Query: ${JSON.stringify(collection.tag_query)}`);
  console.log(`   Items: ${items.length} matched`);
  console.log('');
});

// Demo 5: Get specific collection
console.log('📌 Demo 5: Get Specific Collection');
const livePerf = getCollectionBySlug('live-performances', { publicOnly: false });
if (livePerf) {
  console.log(`Collection: ${livePerf.name}`);
  console.log(`Description: ${livePerf.description}`);
  console.log(`Query: ${JSON.stringify(livePerf.tag_query, null, 2)}`);
  
  const items = getItemsByTagQuery(livePerf.tag_query);
  console.log(`\nMatched Items (${items.length}):`);
  items.forEach(item => {
    const data = JSON.parse(item.data);
    console.log(`   ✓ ${item.title}`);
    console.log(`     Tags: ${data.tags.join(', ')}`);
  });
}

console.log('\n' + '='.repeat(60));
console.log('✅ Demo complete!');
