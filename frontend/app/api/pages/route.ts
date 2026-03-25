import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { pageSchema } from '@/lib/validators';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');

  const client = await clientPromise;
  const db = client.db();

  const query: any = {};
  if (status) query.status = status;

  const items = await db.collection('pages').find(query).sort({ updatedAt: -1, createdAt: -1 }).toArray();
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = await request.json().catch(() => null);
  const parsed = pageSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  const existing = await db.collection('pages').findOne({ slug: parsed.data.slug });
  if (existing) {
    return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
  }

  const now = new Date();
  const result = await db.collection('pages').insertOne({
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
    createdBy: auth.uid,
    updatedBy: auth.uid
  });

  return NextResponse.json({ id: result.insertedId });
}
