/**
 * Database seed script
 * Spec: 010-multi-type-creative-work
 * Task: T010-003
 * 
 * Seeds database with sample data for testing (80 items: 10 per type)
 */

import Database from 'better-sqlite3';
import { generateSlug } from '../docs/.vitepress/utils/slug.js';

const db = new Database('data/mattfisher.db');

// Get existing slugs to avoid duplicates
const existingSlugs = db.prepare('SELECT slug FROM items').all().map(row => row.slug);

// Prepare insert statement
const insertStmt = db.prepare(`
  INSERT INTO items (type, title, slug, data, public, created_at)
  VALUES (?, ?, ?, json(?), ?, datetime('now', ?))
`);

/**
 * Insert an item with auto-generated slug
 */
function insertItem(type, title, data, isPublic = true, daysAgo = 0) {
  const slug = generateSlug(title, existingSlugs);
  existingSlugs.push(slug);
  
  const timeOffset = `-${daysAgo} days`;
  insertStmt.run(type, title, slug, JSON.stringify(data), isPublic ? 1 : 0, timeOffset);
}

console.log('Seeding database with sample items...\n');

// Start transaction for speed
db.exec('BEGIN TRANSACTION');

// === VIDEO (10 items) ===
console.log('Adding video items...');
for (let i = 1; i <= 10; i++) {
  insertItem('video', `Performance Video ${i}`, {
    vimeo_id: `${100000000 + i}`,
    duration: 120 + (i * 10),
    thumbnail: `https://i.vimeocdn.com/video/${100000000 + i}_640.jpg`,
    platform: 'vimeo',
    tags: ['performance', 'live', i % 2 === 0 ? 'experimental' : 'electronic'],
    description: `A live performance captured on video ${i}.`
  }, i <= 7, i);
}

// === IMAGE (10 items) ===
console.log('Adding image items...');
for (let i = 1; i <= 10; i++) {
  insertItem('image', `Visual Composition ${i}`, {
    image_url: `https://cdn.example.com/images/comp-${i}.jpg`,
    width: 1920,
    height: 1080,
    alt_text: `Abstract visual composition ${i}`,
    tags: ['visual', 'abstract', i % 3 === 0 ? 'digital' : 'mixed-media'],
    description: `An abstract visual exploration ${i}.`
  }, i <= 8, i + 10);
}

// === SOUND (10 items) ===
console.log('Adding sound items...');
for (let i = 1; i <= 10; i++) {
  insertItem('sound', `Audio Piece ${i}`, {
    audio_url: `https://cdn.example.com/audio/piece-${i}.mp3`,
    duration: 180 + (i * 15),
    waveform_url: `https://cdn.example.com/waveforms/piece-${i}.json`,
    tags: ['sound', 'ambient', i % 2 === 0 ? 'drone' : 'experimental']
  }, i <= 6, i + 20);
}

// === INTERACTIVE (10 items) ===
console.log('Adding interactive items...');
for (let i = 1; i <= 10; i++) {
  insertItem('interactive', `Interactive Sketch ${i}`, {
    embed_url: `https://editor.p5js.org/mattfisher/full/sketch-${i}`,
    thumbnail: `https://cdn.example.com/thumbs/sketch-${i}.png`,
    interaction_type: 'p5.js',
    width: 800,
    height: 600,
    tags: ['interactive', 'p5js', i % 2 === 0 ? 'generative' : 'responsive'],
    description: `An interactive digital sketch ${i}.`
  }, i <= 7, i + 30);
}

// === POST (10 items) ===
console.log('Adding post items...');
for (let i = 1; i <= 10; i++) {
  insertItem('post', `Thoughts on Creative Process ${i}`, {
    content: `# Creative Process ${i}\n\nSome reflections on the creative process and methodology...`,
    publish_date: new Date(Date.now() - (i * 86400000)).toISOString().split('T')[0],
    excerpt: `Reflections on the creative process, part ${i}.`,
    tags: ['writing', 'process', i % 2 === 0 ? 'methodology' : 'reflection']
  }, i <= 8, i + 40);
}

// === NOTE (10 items) ===
console.log('Adding note items...');
for (let i = 1; i <= 10; i++) {
  insertItem('note', `Quick Note ${i}`, {
    content: `Some quick thoughts about ${i % 2 === 0 ? 'technique' : 'inspiration'}...`,
    tags: ['notes', i % 3 === 0 ? 'technical' : 'ideas'],
    notes: 'Private working notes for myself'
  }, i <= 5, i + 50);
}

// === PIN (10 items) ===
console.log('Adding pin items...');
for (let i = 1; i <= 10; i++) {
  insertItem('pin', `Interesting Article ${i}`, {
    source_url: `https://example.com/article-${i}`,
    source: i % 2 === 0 ? 'youtube' : 'web',
    source_id: i % 2 === 0 ? `yt-${i}` : null,
    synced_at: new Date(Date.now() - (i * 86400000)).toISOString(),
    tags: ['research', 'reading', i % 3 === 0 ? 'music' : 'art'],
    description: `A bookmarked resource about creative topics.`
  }, i <= 6, i + 60);
}

// === LOG (10 items) ===
console.log('Adding log items...');
for (let i = 1; i <= 10; i++) {
  insertItem('log', `Daily Log ${i}`, {
    content: `Today I worked on ${i % 2 === 0 ? 'sound design' : 'visual experiments'}. Made some progress!`,
    publish_date: new Date(Date.now() - (i * 86400000)).toISOString().split('T')[0],
    tags: ['log', 'daily']
  }, i <= 9, i + 70);
}

// Commit transaction
db.exec('COMMIT');

// Verify counts
const counts = db.prepare(`
  SELECT type, COUNT(*) as count 
  FROM items 
  GROUP BY type 
  ORDER BY type
`).all();

console.log('\n✅ Seed complete! Item counts by type:');
counts.forEach(({ type, count }) => {
  console.log(`   ${type}: ${count}`);
});

const total = db.prepare('SELECT COUNT(*) as count FROM items').get();
console.log(`\nTotal items: ${total.count}`);

db.close();
