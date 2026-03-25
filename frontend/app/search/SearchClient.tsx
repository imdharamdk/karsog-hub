'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PlaceCard from '@/components/PlaceCard';
import VillageCard from '@/components/VillageCard';
import TempleCard from '@/components/TempleCard';
import ProductCard from '@/components/ProductCard';
import AdminEditLink from '@/components/AdminEditLink';

type SearchResults = {
  places: any[];
  villages: any[];
  temples: any[];
  products: any[];
};

const emptyResults: SearchResults = {
  places: [],
  villages: [],
  temples: [],
  products: []
};

async function fetchJson(url: string) {
  const res = await fetch(url);
  const text = await res.text();

  if (!res.ok) {
    // Try to surface something useful without assuming JSON.
    const hint = text ? `: ${text.slice(0, 200)}` : '';
    throw new Error(`Request failed (${res.status})${hint}`);
  }

  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Server returned invalid JSON');
  }
}

export default function SearchClient() {
  const params = useSearchParams();
  const query = params.get('q') || '';
  const [results, setResults] = useState<SearchResults>(emptyResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    if (!query) {
      setResults(emptyResults);
      setError('');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    (async () => {
      try {
        const [places, villages, temples, products] = await Promise.all([
          fetchJson(`/api/places?search=${encodeURIComponent(query)}`),
          fetchJson(`/api/villages?search=${encodeURIComponent(query)}`),
          fetchJson(`/api/temples?search=${encodeURIComponent(query)}`),
          fetchJson(`/api/products?search=${encodeURIComponent(query)}`)
        ]);

        if (cancelled) return;

        setResults({
          places: places.items || [],
          villages: villages.items || [],
          temples: temples.items || [],
          products: (products.items || []).map((item: any) => ({
            ...item,
            _id: item._id?.toString?.() ?? item.name
          }))
        });
      } catch (err: any) {
        if (cancelled) return;
        setResults(emptyResults);
        setError(err?.message ?? 'Search failed');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [query]);

  if (!query) {
    return (
      <section className="section-wrap py-12">
        <p className="text-slate-600">Type something in the search bar above.</p>
      </section>
    );
  }

  return (
    <section className="section-wrap py-12 grid gap-10">
      <div>
        <h1 className="text-2xl font-display">Search results for "{query}"</h1>
        {loading ? <p className="text-sm text-slate-600 mt-2">Searching...</p> : null}
        {error ? <p className="text-sm text-red-600 mt-2">{error}</p> : null}
      </div>

      <div className="grid gap-6">
        <div>
          <h2 className="text-xl font-semibold">Places</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            {results.places.map((place: any) => (
              <AdminEditLink key={place._id ?? place.name} section="places" id={place._id ?? null}><PlaceCard place={place} /></AdminEditLink>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Villages</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.villages.map((village: any) => (
              <AdminEditLink key={village._id ?? village.name} section="villages" id={village._id ?? null}><VillageCard village={village} /></AdminEditLink>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Temples</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.temples.map((temple: any) => (
              <AdminEditLink key={temple._id ?? temple.name} section="temples" id={temple._id ?? null}><TempleCard temple={temple} /></AdminEditLink>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Products</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {results.products.map((product: any) => (
              <AdminEditLink key={product._id ?? product.name} section="products" id={product._id ?? null}><ProductCard product={product} /></AdminEditLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
