import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { placeSchema } from '@/lib/validators';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search');

  const client = await clientPromise;
  const db = client.db();

  const query = search
    ? {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { location: { $regex: search, $options: 'i' } }
        ]
      }
    : {};

  const items = await db.collection('places').find(query).sort({ name: 1 }).toArray();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = await request.json();
  const parsed = placeSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  const now = new Date();
  const result = await db.collection('places').insertOne({
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
    createdBy: auth.uid,
    updatedBy: auth.uid
  });

  return NextResponse.json({ id: result.insertedId });
}
