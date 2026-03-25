import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { templeSchema } from '@/lib/validators';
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
          { history: { $regex: search, $options: 'i' } },
          { mythology: { $regex: search, $options: 'i' } },
          { festivals: { $regex: search, $options: 'i' } }
        ]
      }
    : {};

  const items = await db.collection('temples').find(query).sort({ name: 1 }).toArray();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = await request.json();
  const parsed = templeSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  const now = new Date();
  const result = await db.collection('temples').insertOne({
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
    createdBy: auth.uid,
    updatedBy: auth.uid
  });

  return NextResponse.json({ id: result.insertedId });
}
