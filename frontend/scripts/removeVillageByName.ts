import { MongoClient } from 'mongodb';
import fs from 'node:fs';
import path from 'node:path';

function loadEnvLocal() {
  // Minimal .env.local loader for scripts (Next.js loads env automatically, but plain tsx does not).
  const p = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(p)) return;

  const raw = fs.readFileSync(p, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const idx = trimmed.indexOf('=');
    if (idx <= 0) continue;

    const key = trimmed.slice(0, idx).trim();
    let value = trimmed.slice(idx + 1).trim();

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvLocal();

const name = process.argv.slice(2).join(' ').trim();
if (!name) {
  console.error('Usage: tsx scripts/removeVillageByName.ts <village name>');
  process.exit(1);
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGODB_URI (set it in frontend/.env.local)');
  process.exit(1);
}

const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db();

  const result = await db.collection('villages').deleteMany({
    name: { $regex: `^${escapeRegExp(name)}$`, $options: 'i' }
  });

  console.log(JSON.stringify({ deletedCount: result.deletedCount }));
  await client.close();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
