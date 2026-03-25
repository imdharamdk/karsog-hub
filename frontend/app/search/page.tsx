import { Suspense } from 'react';
import SearchClient from './SearchClient';

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <section className="section-wrap py-12">
          <p className="text-slate-600">Loading search...</p>
        </section>
      }
    >
      <SearchClient />
    </Suspense>
  );
}
