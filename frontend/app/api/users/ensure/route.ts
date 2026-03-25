import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { verifyFirebaseToken, isAdminEmail } from '@/lib/auth';

export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  const decoded = await verifyFirebaseToken(token);
  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const client = await clientPromise;
  const db = client.db();

  const payload = await request.json().catch(() => ({}));
  const nameFromToken = decoded.name || payload?.name || decoded.email || 'User';

  const shouldBeAdmin = isAdminEmail(decoded.email);

  const result = await db.collection('users').findOneAndUpdate(
    { uid: decoded.uid },
    {
      $set: {
        uid: decoded.uid,
        email: decoded.email,
        name: nameFromToken,
        photoURL: decoded.picture ?? null,
        updatedAt: new Date(),
        lastLoginAt: new Date(),
        ...(shouldBeAdmin ? { role: 'admin' } : {})
      },
      $setOnInsert: {
        role: 'user',
        createdAt: new Date()
      }
    },
    { upsert: true, returnDocument: 'after' }
  );

  const user = result?.value ?? null;

  return NextResponse.json({
    ok: true,
    user: user
      ? {
          uid: user.uid,
          email: user.email,
          name: user.name,
          photoURL: user.photoURL ?? null,
          role: user.role || 'user'
        }
      : null
  });
}
