import { Suspense } from 'react';
import AdminClient from './AdminClient';

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <section className="section-wrap py-12">
          <p>Loading...</p>
        </section>
      }
    >
      <AdminClient />
    </Suspense>
  );
}
