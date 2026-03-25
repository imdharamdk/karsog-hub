'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { siteDefaults, type SiteSettings } from '@/lib/siteDefaults';

function mergeDefaults(value: any): SiteSettings {
  const v = value && typeof value === 'object' ? value : {};
  return {
    ...siteDefaults,
    ...v,
    homeHero: { ...siteDefaults.homeHero, ...(v.homeHero || {}) },
    homeCounts: { ...siteDefaults.homeCounts, ...(v.homeCounts || {}) },
    shop: { ...siteDefaults.shop, ...(v.shop || {}) },
    cart: { ...siteDefaults.cart, ...(v.cart || {}) },
    footer: { ...siteDefaults.footer, ...(v.footer || {}) }
  };
}

export default function SiteSettingsAdminSection() {
  const { user } = useAuth();
  const [value, setValue] = useState<SiteSettings>(siteDefaults);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user?.token) return;

    setLoading(true);
    fetch('/api/site?key=site', {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        setValue(mergeDefaults(data?.value));
      })
      .catch(() => {
        setValue(siteDefaults);
      })
      .finally(() => setLoading(false));
  }, [user?.token]);

  const save = async () => {
    if (!user?.token) return;
    setSaving(true);
    setMessage('');

    const res = await fetch('/api/site', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user.token}`
      },
      body: JSON.stringify({ key: 'site', value })
    });

    if (res.ok) setMessage('Saved');
    else {
      const data = await res.json().catch(() => ({}));
      setMessage(data?.error || 'Failed to save');
    }

    setSaving(false);
  };

  return (
    <div className="card p-6 grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-forest-700">Site Settings</h3>
          <p className="text-xs text-slate-500">Home hero and page copy (editable).</p>
        </div>
        <button className="btn-primary" type="button" onClick={save} disabled={saving || loading || !user?.token}>
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      {loading ? <p className="text-sm text-slate-600">Loading...</p> : null}

      <div className="grid gap-4">
        <p className="text-sm font-semibold text-slate-700">Home Hero</p>
        <input className="input" value={value.homeHero.eyebrow} onChange={(e) => setValue({ ...value, homeHero: { ...value.homeHero, eyebrow: e.target.value } })} placeholder="Eyebrow" />
        <textarea className="input" rows={2} value={value.homeHero.title} onChange={(e) => setValue({ ...value, homeHero: { ...value.homeHero, title: e.target.value } })} placeholder="Title" />
        <textarea className="input" rows={3} value={value.homeHero.subtitle} onChange={(e) => setValue({ ...value, homeHero: { ...value.homeHero, subtitle: e.target.value } })} placeholder="Subtitle" />
        <div className="grid gap-2 md:grid-cols-2">
          <input className="input" value={value.homeHero.primaryCtaText} onChange={(e) => setValue({ ...value, homeHero: { ...value.homeHero, primaryCtaText: e.target.value } })} placeholder="Primary CTA text" />
          <input className="input" value={value.homeHero.primaryCtaHref} onChange={(e) => setValue({ ...value, homeHero: { ...value.homeHero, primaryCtaHref: e.target.value } })} placeholder="Primary CTA href" />
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          <input className="input" value={value.homeHero.secondaryCtaText} onChange={(e) => setValue({ ...value, homeHero: { ...value.homeHero, secondaryCtaText: e.target.value } })} placeholder="Secondary CTA text" />
          <input className="input" value={value.homeHero.secondaryCtaHref} onChange={(e) => setValue({ ...value, homeHero: { ...value.homeHero, secondaryCtaHref: e.target.value } })} placeholder="Secondary CTA href" />
        </div>

        <p className="text-sm font-semibold text-slate-700">Home Featured Counts</p>
        <div className="grid gap-2 md:grid-cols-4">
          <input className="input" type="number" min={0} value={value.homeCounts.featuredPlaces} onChange={(e) => setValue({ ...value, homeCounts: { ...value.homeCounts, featuredPlaces: Number(e.target.value) } })} placeholder="Places" />
          <input className="input" type="number" min={0} value={value.homeCounts.featuredVillages} onChange={(e) => setValue({ ...value, homeCounts: { ...value.homeCounts, featuredVillages: Number(e.target.value) } })} placeholder="Villages" />
          <input className="input" type="number" min={0} value={value.homeCounts.featuredTemples} onChange={(e) => setValue({ ...value, homeCounts: { ...value.homeCounts, featuredTemples: Number(e.target.value) } })} placeholder="Temples" />
          <input className="input" type="number" min={0} value={value.homeCounts.featuredProducts} onChange={(e) => setValue({ ...value, homeCounts: { ...value.homeCounts, featuredProducts: Number(e.target.value) } })} placeholder="Products" />
        </div>

        <p className="text-sm font-semibold text-slate-700">Shop Page</p>
        <input className="input" value={value.shop.title} onChange={(e) => setValue({ ...value, shop: { ...value.shop, title: e.target.value } })} placeholder="Shop title" />
        <textarea className="input" rows={2} value={value.shop.subtitle} onChange={(e) => setValue({ ...value, shop: { ...value.shop, subtitle: e.target.value } })} placeholder="Shop subtitle" />

        <p className="text-sm font-semibold text-slate-700">Cart Page</p>
        <input className="input" value={value.cart.title} onChange={(e) => setValue({ ...value, cart: { ...value.cart, title: e.target.value } })} placeholder="Cart title" />
        <input className="input" value={value.cart.emptyMessage} onChange={(e) => setValue({ ...value, cart: { ...value.cart, emptyMessage: e.target.value } })} placeholder="Empty cart message" />
        <input className="input" value={value.cart.checkoutTitle} onChange={(e) => setValue({ ...value, cart: { ...value.cart, checkoutTitle: e.target.value } })} placeholder="Checkout title" />
        <input className="input" value={value.cart.successMessage} onChange={(e) => setValue({ ...value, cart: { ...value.cart, successMessage: e.target.value } })} placeholder="Success message" /></div>

      {message ? <p className="text-xs text-forest-700">{message}</p> : null}
    </div>
  );
}
