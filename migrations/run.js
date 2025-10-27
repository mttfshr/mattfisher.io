// Simple migration runner
import Database from 'better-sqlite3';
import fs from 'fs';

export async function runMigrations() {
  const db = new Database('data/mattfisher.db');
  const files = fs.readdirSync('migrations').filter(f => f.endsWith('.js')).sort();

  for (const file of files) {
    const { up } = await import(`./migrations/${file}`);
    up(db);
  }

  db.close();
}