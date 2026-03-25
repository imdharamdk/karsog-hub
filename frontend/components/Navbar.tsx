'use client';

import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const [query, setQuery] = useState('');
  const router = useRouter();
  const isAdmin = !!user && (user.role === "admin" || (!!user.email && adminEmails.includes(user.email.toLowerCase())));

  return (
    <header className="bg-white/90 backdrop-blur border-b border-slate-100 sticky top-0 z-30">
      <div className="section-wrap py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-semibold text-forest-700 font-display">
            Karsog Hub
          </Link>
          <Link href="/shop" className="md:hidden text-forest-700 font-semibold">
            Shop
          </Link>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
          }}
          className="flex-1 max-w-xl"
        >
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search places, villages, temples, products..."
            className="input"
          />
        </form>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          <Link href="/places" className="hover:text-forest-700">Places</Link>
          <Link href="/villages" className="hover:text-forest-700">Villages</Link>
          <Link href="/temples" className="hover:text-forest-700">Temples</Link>
          <Link href="/culture" className="hover:text-forest-700">Culture</Link>
          <Link href="/shop" className="hover:text-forest-700">Shop</Link>
          <Link href="/cart" className="hover:text-forest-700">Cart</Link>
          {isAdmin ? <Link href="/admin" className="hover:text-forest-700">Admin</Link> : null}
          {!loading && user ? (
            <>
              <span className="text-slate-600 font-normal">Logged in{isAdmin ? ' (Admin)' : ''}</span>
              <button onClick={logout} className="text-forest-700">
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="text-forest-700">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
