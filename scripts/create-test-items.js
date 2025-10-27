import Database from 'better-sqlite3';

const db = new Database('./data/mattfisher.db');

console.log('Creating test items for each type...\n');

// Test Image
const imageResult = db.prepare(`
  INSERT INTO items (type, title, slug, data, public)
  VALUES ('image', 'Test Image', 'test-image', ?, 1)
`).run(JSON.stringify({
  image_url: 'https://picsum.photos/1920/1080',
  width: 1920,
  height: 1080,
  alt_text: 'Random test image from Lorem Picsum',
  tags: ['test', 'image'],
  description: 'Test image for PhotoSwipe lightbox functionality'
}));

console.log(`✅ Created image item (ID: ${imageResult.lastInsertRowid})`);

// Test Sound Clip
const soundResult = db.prepare(`
  INSERT INTO items (type, title, slug, data, public)
  VALUES ('sound', 'Test Sound', 'test-sound', ?, 1)
`).run(JSON.stringify({
  audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  duration: 360,
  tags: ['test', 'music'],
  description: 'Test audio file for Howler.js player'
}));

console.log(`✅ Created sound item (ID: ${soundResult.lastInsertRowid})`);

// Test Interactive
const interactiveResult = db.prepare(`
  INSERT INTO items (type, title, slug, data, public)
  VALUES ('interactive', 'Test Sketch', 'test-interactive', ?, 1)
`).run(JSON.stringify({
  embed_url: 'https://editor.p5js.org/p5/full/L-hcB2WN-',
  thumbnail: 'https://picsum.photos/800/600',
  interaction_type: 'p5.js',
  width: 800,
  height: 600,
  tags: ['test', 'generative'],
  description: 'Test p5.js sketch embed'
}));

console.log(`✅ Created interactive item (ID: ${interactiveResult.lastInsertRowid})`);

// Test Post
const postResult = db.prepare(`
  INSERT INTO items (type, title, slug, data, public)
  VALUES ('post', 'Test Post', 'test-post', ?, 1)
`).run(JSON.stringify({
  content: '# Test Post\n\nThis is a **test post** with markdown.\n\n## Features\n\n- Markdown rendering\n- DOMPurify sanitization\n- Syntax highlighting\n\n```javascript\nconst test = "hello world";\nconsole.log(test);\n```',
  publish_date: '2025-10-26',
  excerpt: 'Test post with markdown rendering',
  tags: ['test', 'writing']
}));

console.log(`✅ Created post item (ID: ${postResult.lastInsertRowid})`);

// Test Note
const noteResult = db.prepare(`
  INSERT INTO items (type, title, slug, data, public)
  VALUES ('note', 'Test Note', 'test-note', ?, 1)
`).run(JSON.stringify({
  content: 'This is a simple test note with *emphasis* and a [link](https://example.com).',
  publish_date: '2025-10-26',
  tags: ['test', 'quick-note']
}));

console.log(`✅ Created note item (ID: ${noteResult.lastInsertRowid})`);

console.log('\n🎉 All test items created successfully!');
console.log('\nYou can now view them at:');
console.log('  - http://localhost:5173/items/test-image');
console.log('  - http://localhost:5173/items/test-sound');
console.log('  - http://localhost:5173/items/test-interactive');
console.log('  - http://localhost:5173/items/test-post');
console.log('  - http://localhost:5173/items/test-note');

db.close();
