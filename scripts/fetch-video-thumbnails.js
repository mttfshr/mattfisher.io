#!/usr/bin/env node
/** Fill missing data.thumbnail on video items via Vimeo oEmbed. Usage: node scripts/fetch-video-thumbnails.js */
import Database from 'better-sqlite3';
const db = new Database('data/mattfisher.db');
const rows = db.prepare("SELECT id, slug, data FROM items WHERE type='video'").all();
const upd = db.prepare('UPDATE items SET data = ? WHERE id = ?');
let ok = 0, fail = 0;
for (const r of rows) {
  const d = JSON.parse(r.data);
  if (d.thumbnail || !d.source_url) continue;
  try {
    const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(d.source_url)}&width=1280`);
    if (!res.ok) throw new Error(res.status);
    const j = await res.json();
    d.thumbnail = j.thumbnail_url;
    d.thumbnail_width = j.thumbnail_width;
    d.thumbnail_height = j.thumbnail_height;
    upd.run(JSON.stringify(d), r.id);
    ok++;
  } catch (e) { fail++; console.warn('failed', r.slug, e.message); }
  await new Promise(r => setTimeout(r, 300));
}
console.log(`fetched ${ok}, failed ${fail}`);
