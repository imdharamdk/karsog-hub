'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

type CultureValue = {
  history: string;
  traditions: string;
  festivals: string;
  food: string;
};

const empty: CultureValue = {
  history: '',
  traditions: '',
  festivals: '',
  food: ''
};

export default function CultureAdminSection() {
  const { user } = useAuth();
  const [value, setValue] = useState<CultureValue>(empty);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user?.token) return;

    setLoading(true);
    fetch('/api/site?key=culture', {
      headers: { Authorization: `Bearer ${user.token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.value && typeof data.value === 'object') {
          setValue({
            history: String(data.value.history || ''),
            traditions: String(data.value.traditions || ''),
            festivals: String(data.value.festivals || ''),
            food: String(data.value.food || '')
          });
        }
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, [user?.token]);

  const save = async () => {
    if (!user?.token) return;
    setSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/site', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({ key: 'culture', value })
      });

      if (res.ok) {
        setMessage('Saved');
      } else {
        const data = await res.json().catch(() => ({}));
        setMessage(data?.error || 'Failed to save');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card p-6 grid gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-forest-700">Culture Page Content</h3>
        <button className="btn-primary" type="button" onClick={save} disabled={saving || loading || !user?.token}>
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>

      {loading ? <p className="text-sm text-slate-600">Loading...</p> : null}

      <label className="text-sm">
        History
        <textarea className="input mt-1" rows={4} value={value.history} onChange={(e) => setValue({ ...value, history: e.target.value })} />
      </label>
      <label className="text-sm">
        Traditions
        <textarea className="input mt-1" rows={4} value={value.traditions} onChange={(e) => setValue({ ...value, traditions: e.target.value })} />
      </label>
      <label className="text-sm">
        Festivals
        <textarea className="input mt-1" rows={4} value={value.festivals} onChange={(e) => setValue({ ...value, festivals: e.target.value })} />
      </label>
      <label className="text-sm">
        Food
        <textarea className="input mt-1" rows={4} value={value.food} onChange={(e) => setValue({ ...value, food: e.target.value })} />
      </label>

      {message ? <p className="text-xs text-forest-700">{message}</p> : null}
      <p className="text-xs text-slate-500">This updates the DB value used by /culture and the home page culture section.</p>
    </div>
  );
}
