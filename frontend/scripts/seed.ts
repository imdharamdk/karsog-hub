import { MongoClient } from 'mongodb';
import { places, villages, temples, products } from '../lib/sampleData';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGODB_URI');
  process.exit(1);
}

const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db();

  await db.collection('places').deleteMany({});
  await db.collection('villages').deleteMany({});
  await db.collection('temples').deleteMany({});
  await db.collection('products').deleteMany({});

  await db.collection('places').insertMany(places.map((item) => ({ ...item, createdAt: new Date() })));
  await db.collection('villages').insertMany(villages.map((item) => ({ ...item, createdAt: new Date() })));
  await db.collection('temples').insertMany(temples.map((item) => ({ ...item, createdAt: new Date() })));
  await db.collection('products').insertMany(products.map((item) => ({ ...item, createdAt: new Date() })));

  console.log('Seed complete');
  await client.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
