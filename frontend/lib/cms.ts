import clientPromise from '@/lib/mongodb';

export async function getPublishedPageBySlug(slug: string) {
  const client = await clientPromise;
  const db = client.db();
  return db.collection('pages').findOne({ slug, status: 'published' });
}
