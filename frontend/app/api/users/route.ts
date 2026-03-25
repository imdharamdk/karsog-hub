import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { userSchema } from '@/lib/validators';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search');

  const client = await clientPromise;
  const db = client.db();

  const query = search
    ? {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }
    : {};

  const items = await db.collection('users').find(query).sort({ createdAt: -1 }).toArray();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = await request.json();
  const parsed = userSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();

  const result = await db.collection('users').insertOne({
    ...parsed.data,
    role: parsed.data.role ?? 'user',
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: auth.uid
  });

  return NextResponse.json({ id: result.insertedId });
}
