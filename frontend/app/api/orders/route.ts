import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { orderSchema } from '@/lib/validators';
import { verifyFirebaseToken } from '@/lib/auth';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const client = await clientPromise;
  const db = client.db();

  const items = await db.collection('orders').find({}).sort({ createdAt: -1 }).toArray();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const decoded = await verifyFirebaseToken(token);

  const payload = await request.json();
  const parsed = orderSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  const now = new Date();
  const result = await db.collection('orders').insertOne({
    ...parsed.data,
    userId: decoded?.uid ?? null,
    status: 'pending',
    paymentMode: 'COD',
    createdAt: now,
    updatedAt: now
  });

  return NextResponse.json({ id: result.insertedId });
}
