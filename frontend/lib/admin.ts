import clientPromise from '@/lib/mongodb';
import { isAdminEmail } from '@/lib/auth';

export async function isAdminUser(uid: string, email?: string | null): Promise<boolean> {
  if (isAdminEmail(email)) return true;

  try {
    const client = await clientPromise;
    const db = client.db();
    const user = await db
      .collection('users')
      .findOne({ uid }, { projection: { role: 1 } });
    return user?.role === 'admin';
  } catch {
    return false;
  }
}
