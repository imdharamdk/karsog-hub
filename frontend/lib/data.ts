import clientPromise from '@/lib/mongodb';
import { places, villages, temples, products } from '@/lib/sampleData';

export async function getCollectionData(collectionName: string, fallback: any[]) {
  try {
    const client = await clientPromise;
    const db = client.db();
    const items = await db.collection(collectionName).find({}).toArray();
    if (items.length) return items;
  } catch {
    // Ignore and fall back
  }
  return fallback;
}

export async function getPlaces() {
  return getCollectionData('places', places);
}

export async function getVillages() {
  return getCollectionData('villages', villages);
}

export async function getTemples() {
  return getCollectionData('temples', temples);
}

export async function getProducts() {
  return getCollectionData('products', products);
}


export async function getSiteValue<T>(key: string, fallback: T): Promise<T> {
  try {
    const client = await clientPromise;
    const db = client.db();
    const doc = await db.collection('site').findOne({ key });
    if (doc && doc.value != null) return doc.value as T;
  } catch {
    // Ignore and fall back
  }
  return fallback;
}
