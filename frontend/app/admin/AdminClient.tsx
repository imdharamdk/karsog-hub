'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import AdminSection from '@/components/AdminSection';
import UsersAdminSection from '@/components/UsersAdminSection';
import OrdersAdminSection from '@/components/OrdersAdminSection';
import CultureAdminSection from '@/components/CultureAdminSection';
import SiteSettingsAdminSection from '@/components/SiteSettingsAdminSection';

const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export default function AdminClient() {
  const { user, loading } = useAuth();
  const params = useSearchParams();

  const isAdmin = !!user && (user.role === "admin" || (!!user.email && adminEmails.includes(user.email.toLowerCase())));

  const section = params.get('section') || '';
  const edit = params.get('edit') || '';

  const auto = useMemo(() => ({ section, edit }), [section, edit]);

  if (loading) {
    return (
      <section className="section-wrap py-12">
        <p>Loading...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="section-wrap py-12">
        <p className="text-slate-600">Please login to access admin.</p>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="section-wrap py-12">
        <p className="text-slate-600">You are logged in but not an admin.</p>
      </section>
    );
  }

  return (
    <section className="section-wrap py-12 grid gap-6">
      <h1 className="text-3xl font-display">Admin Panel</h1>
      <SiteSettingsAdminSection />
      <CultureAdminSection />

      <AdminSection
        section="places"
        title="Places"
        endpoint="/api/places"
        autoEditId={auto.section === 'places' ? auto.edit : undefined}
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'description', label: 'Description (100+ words)', type: 'textarea' },
          { name: 'history', label: 'History', type: 'textarea' },
          { name: 'bestTimeToVisit', label: 'Best time to visit' },
          { name: 'travelTips', label: 'Travel tips', type: 'textarea' },
          { name: 'location', label: 'Location' },
          { name: 'images', label: 'Images (comma separated URLs)', type: 'images' }
        ]}
      />

      <AdminSection
        section="villages"
        title="Villages"
        endpoint="/api/villages"
        autoEditId={auto.section === 'villages' ? auto.edit : undefined}
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'description', label: 'Description', type: 'textarea' },
          { name: 'mainCrops', label: 'Main crops (comma separated)', type: 'array' },
          { name: 'lifestyle', label: 'Lifestyle', type: 'textarea' },
          { name: 'nearbyAttractions', label: 'Nearby attractions (comma separated)', type: 'array' },
          { name: 'image', label: 'Image URL', type: 'image' }
        ]}
      />

      <AdminSection
        section="temples"
        title="Temples"
        endpoint="/api/temples"
        autoEditId={auto.section === 'temples' ? auto.edit : undefined}
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'history', label: 'History', type: 'textarea' },
          { name: 'mythology', label: 'Mythology', type: 'textarea' },
          { name: 'festivals', label: 'Festivals' },
          { name: 'importance', label: 'Importance', type: 'textarea' },
          { name: 'image', label: 'Image URL', type: 'image' }
        ]}
      />

      <AdminSection
        section="products"
        title="Products"
        endpoint="/api/products"
        autoEditId={auto.section === 'products' ? auto.edit : undefined}
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'description', label: 'Description', type: 'textarea' },
          { name: 'price', label: 'Price (INR)', type: 'number' },
          { name: 'stock', label: 'Stock', type: 'number' },
          { name: 'image', label: 'Image URL', type: 'image' }
        ]}
      />



      <AdminSection
        section="pages"
        title="Pages (CMS)"
        endpoint="/api/pages"
        autoEditId={auto.section === 'pages' ? auto.edit : undefined}
        fields={[
          { name: 'title', label: 'Title' },
          { name: 'slug', label: 'Slug (URL)', placeholder: 'about-karsog' },
          { name: 'summary', label: 'Summary', type: 'textarea' },
          { name: 'heroImage', label: 'Hero Image', type: 'image' },
          { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
          { name: 'content', label: 'Content', type: 'textarea' }
        ]}
      />

      <AdminSection
        section="leads"
        title="Leads (CRM)"
        endpoint="/api/leads"
        autoEditId={auto.section === 'leads' ? auto.edit : undefined}
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'email', label: 'Email' },
          { name: 'phone', label: 'Phone' },
          { name: 'source', label: 'Source' },
          { name: 'status', label: 'Status', type: 'select', options: ['new', 'contacted', 'qualified', 'lost', 'won'] },
          { name: 'notes', label: 'Notes', type: 'textarea' },
          { name: 'message', label: 'Message', type: 'textarea' }
        ]}
      />

      <UsersAdminSection />
      <OrdersAdminSection />
    </section>
  );
}
