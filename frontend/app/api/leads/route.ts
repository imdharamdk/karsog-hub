import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { leadSchema } from '@/lib/validators';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const client = await clientPromise;
  const db = client.db();
  const items = await db.collection('leads').find({}).sort({ createdAt: -1 }).toArray();
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null);
  const parsed = leadSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  const now = new Date();
  const doc = {
    name: parsed.data.name,
    email: parsed.data.email ?? null,
    phone: parsed.data.phone ?? null,
    message: parsed.data.message ?? null,
    source: parsed.data.source ?? 'website',
    status: 'new',
    notes: '',
    createdAt: now,
    updatedAt: now
  };

  const result = await db.collection('leads').insertOne(doc);
  return NextResponse.json({ id: result.insertedId });
}
