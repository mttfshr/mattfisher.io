#!/usr/bin/env node
/**
 * One-off import: docs/workbook/videos/*.md -> items (type 'video').
 * Skips slugs that already exist. Usage: node scripts/import-workbook-videos.js [--dry-run]
 */
import Database from 'better-sqlite3';
import yaml from 'js-yaml';
import fs from 'fs';
import path from 'path';

const dryRun = process.argv.includes('--dry-run');
const dir = 'docs/workbook/videos';
const db = new Database('data/mattfisher.db');
const exists = db.prepare('SELECT 1 FROM items WHERE slug = ?');
const insert = db.prepare(
  'INSERT INTO items (type,title,slug,data,public,created_at,updated_at) VALUES (\'video\',?,?,?,?,?,?)'
);

const toSeconds = d => {
  if (d == null) return null;
  if (typeof d === 'number') return d;
  const p = String(d).split(':').map(Number);
  return p.some(isNaN) ? null : p.reduce((a, n) => a * 60 + n, 0);
};

let added = 0, skipped = 0;
for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
  const slug = path.basename(file, '.md');
  if (exists.get(slug)) { skipped++; continue; }
  const text = fs.readFileSync(path.join(dir, file), 'utf8');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) { console.warn('no frontmatter:', file); continue; }
  const fm = yaml.load(m[1]);
  const body = m[2].replace(/<!--[\s\S]*?-->/g, '').trim();
  const media = fm.media || {};
  const vimeoId = fm.vimeoId ? String(fm.vimeoId) : (media.url || '').match(/vimeo\.com\/(\d+)/)?.[1];
  const date = fm.date ? new Date(fm.date) : fm.year ? new Date(Date.UTC(fm.year, 0, 1)) : new Date();
  const iso = date.toISOString().replace('T', ' ').slice(0, 19);
  const data = {
    vimeo_id: vimeoId,
    platform: media.provider || 'vimeo',
    source_url: media.url,
    duration: toSeconds(fm.duration),
    thumbnail: media.thumbnail,
    description: fm.description,
    content: body || undefined,
    tags: fm.tags || [],
    publish_date: iso.slice(0, 10)
  };
  Object.keys(data).forEach(k => data[k] === undefined && delete data[k]);
  if (!dryRun) insert.run(fm.title, slug, JSON.stringify(data), fm.public === false ? 0 : 1, iso, iso);
  added++;
}
console.log(`${dryRun ? '[dry run] ' : ''}added ${added}, skipped ${skipped}`);
