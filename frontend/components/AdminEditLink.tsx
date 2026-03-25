'use client';

import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';

const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

type AdminEditLinkProps = {
  section: 'places' | 'villages' | 'temples' | 'products' | string;
  id?: string | null;
  children: React.ReactNode;
};

export default function AdminEditLink({ section, id, children }: AdminEditLinkProps) {
  const { user } = useAuth();
  const isAdmin = !!user && (user.role === "admin" || (!!user.email && adminEmails.includes(user.email.toLowerCase())));

  if (!isAdmin || !id) return <>{children}</>;

  return (
    <Link
      href={`/admin?section=${encodeURIComponent(section)}&edit=${encodeURIComponent(id)}`}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-500 rounded-2xl"
      title="Edit (admin)"
    >
      <div className="cursor-pointer hover:shadow-lg transition">{children}</div>
    </Link>
  );
}
