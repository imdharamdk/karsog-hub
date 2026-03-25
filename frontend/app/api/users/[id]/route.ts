import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/mongodb';
import { requireAdmin } from '@/lib/requireAdmin';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const client = await clientPromise;
  const db = client.db();
  const item = await db.collection('users').findOne({ _id: new ObjectId(id) });
  return NextResponse.json({ item });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = await request.json();
  const updates: Record<string, any> = {};
  if (typeof payload?.name === 'string') updates.name = payload.name;
  if (typeof payload?.email === 'string') updates.email = payload.email;
  if (payload?.role === 'user' || payload?.role === 'admin') updates.role = payload.role;
  if (typeof payload?.photoURL === 'string') updates.photoURL = payload.photoURL;

  const client = await clientPromise;
  const db = client.db();
  await db.collection('users').updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...updates, updatedAt: new Date(), updatedBy: auth.uid } }
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const client = await clientPromise;
  const db = client.db();
  await db.collection('users').deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
