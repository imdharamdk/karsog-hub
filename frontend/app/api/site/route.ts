import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get('key');

  if (!key) {
    return NextResponse.json({ error: 'Missing key' }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();
  const doc = await db.collection('site').findOne({ key });

  return NextResponse.json({ key, value: doc?.value ?? null });
}

export async function PUT(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = await request.json().catch(() => null);
  const key = payload?.key;
  const value = payload?.value;

  if (typeof key !== 'string' || !key.trim()) {
    return NextResponse.json({ error: 'Invalid key' }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  await db.collection('site').updateOne(
    { key },
    {
      $set: {
        key,
        value,
        updatedAt: new Date(),
        updatedBy: auth.uid
      },
      $setOnInsert: {
        createdAt: new Date()
      }
    },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}
