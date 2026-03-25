import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/mongodb';
import { verifyFirebaseToken } from '@/lib/auth';
import { isAdminUser } from '@/lib/admin';
import { requireAdmin } from '@/lib/requireAdmin';

const allowedStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const decoded = await verifyFirebaseToken(token);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const client = await clientPromise;
  const db = client.db();
  const order = await db.collection('orders').findOne({ _id: new ObjectId(id) });

  if (!order) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const isAdmin = await isAdminUser(decoded.uid, decoded.email);
  if (!isAdmin && order.userId !== decoded.uid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({ item: order });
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
  if (typeof payload?.status === 'string' && allowedStatuses.includes(payload.status)) {
    updates.status = payload.status;
  }
  if (typeof payload?.adminNote === 'string') {
    updates.adminNote = payload.adminNote;
  }

  const client = await clientPromise;
  const db = client.db();
  await db.collection('orders').updateOne(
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
  await db.collection('orders').deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ ok: true });
}
