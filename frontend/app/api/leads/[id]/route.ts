import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/mongodb';
import { leadSchema } from '@/lib/validators';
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
  const item = await db.collection('leads').findOne({ _id: new ObjectId(id) });
  return NextResponse.json({ item });
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const auth = await requireAdmin(token);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const payload = await request.json().catch(() => null);
  const parsed = leadSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const updates: Record<string, any> = {};
  if (typeof parsed.data.name === 'string') updates.name = parsed.data.name;
  if (typeof parsed.data.email === 'string' || parsed.data.email == null) updates.email = parsed.data.email ?? null;
  if (typeof parsed.data.phone === 'string' || parsed.data.phone == null) updates.phone = parsed.data.phone ?? null;
  if (typeof parsed.data.message === 'string' || parsed.data.message == null) updates.message = parsed.data.message ?? null;
  if (typeof parsed.data.source === 'string' || parsed.data.source == null) updates.source = parsed.data.source ?? null;
  if (parsed.data.status) updates.status = parsed.data.status;
  if (typeof parsed.data.notes === 'string') updates.notes = parsed.data.notes;
  updates.updatedAt = new Date();
  updates.updatedBy = auth.uid;

  const client = await clientPromise;
  const db = client.db();
  await db.collection('leads').updateOne({ _id: new ObjectId(id) }, { $set: updates });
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
  await db.collection('leads').deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
