'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import ImageUploader from '@/components/ImageUploader';

type Field = {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'array' | 'image' | 'images' | 'select';
  options?: string[];
  placeholder?: string;
};

type AdminSectionProps = {
  section?: string;
  title: string;
  endpoint: string;
  fields: Field[];
  autoEditId?: string;
};

function toCsv(value: unknown) {
  if (Array.isArray(value)) return value.join(', ');
  return String(value ?? '');
}

function parseCsv(value: unknown) {
  return String(value || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

export default function AdminSection({ section, title, endpoint, fields, autoEditId }: AdminSectionProps) {
  const { user } = useAuth();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lastAutoEditIdRef = useRef<string | null>(null);

  const [items, setItems] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, any>>({});
  const [message, setMessage] = useState('');

  const fetchItems = async () => {
    const res = await fetch(endpoint, {
      cache: 'no-store',
      headers: user?.token ? { Authorization: `Bearer ${user.token}` } : undefined
    });
    const data = await res.json().catch(() => ({}));
    setItems(data.items || []);
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.token]);

  useEffect(() => {
    if (!autoEditId) return;
    if (lastAutoEditIdRef.current === String(autoEditId)) return;
    if (!items.length) return;

    const found = items.find((it) => String(it._id) === String(autoEditId));
    if (!found) return;

    lastAutoEditIdRef.current = String(autoEditId);

    const next: Record<string, any> = { ...found };
    fields.forEach((f) => {
      if (f.type === 'array') next[f.name] = toCsv(found[f.name]);
      if (f.type === 'images') next[f.name] = toCsv(found[f.name]);
    });

    setEditingId(found._id);
    setFormState(next);
    setMessage('');

    // Scroll this section into view so the form is visible.
    setTimeout(() => {
      rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }, [autoEditId, items, fields]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');

    const payload: Record<string, any> = {};
    fields.forEach((field) => {
      const value = formState[field.name];
      if (field.type === 'number') payload[field.name] = Number(value);
      else if (field.type === 'array' || field.type === 'images') payload[field.name] = parseCsv(value);
      else payload[field.name] = value;
    });

    const res = await fetch(editingId ? `${endpoint}/${editingId}` : endpoint, {
      method: editingId ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user?.token ?? ''}`
      },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      setMessage(editingId ? 'Updated successfully' : 'Added successfully');
      setFormState({});
      setEditingId(null);
      fetchItems();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data?.error ?? 'Failed to save');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    const res = await fetch(`${endpoint}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user?.token ?? ''}` }
    });
    if (res.ok) {
      fetchItems();
    }
  };

  return (
    <div ref={rootRef} data-section={section || title.toLowerCase()} className="card p-6 grid gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-forest-700">{title}</h3>
        <button
          className="text-xs text-forest-700"
          onClick={() => {
            setEditingId(null);
            setFormState({});
            setMessage('');
          }}
          type="button"
        >
          Clear form
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3">
        {fields.map((field) => {
          const currentValue = formState[field.name] ?? '';

          if (field.type === 'textarea') {
            return (
              <label key={field.name} className="text-sm">
                {field.label}
                <textarea
                  className="input mt-1"
                  rows={3}
                  value={currentValue}
                  placeholder={field.placeholder}
                  onChange={(event) => setFormState({ ...formState, [field.name]: event.target.value })}
                />
              </label>
            );
          }

          if (field.type === 'image') {
            return (
              <div key={field.name} className="grid gap-2">
                <label className="text-sm">
                  {field.label}
                  <input
                    className="input mt-1"
                    type="text"
                    value={String(currentValue)}
                    placeholder={field.placeholder || 'https://... or /images/...'}
                    onChange={(event) => setFormState({ ...formState, [field.name]: event.target.value })}
                  />
                </label>
                <ImageUploader
                  label="Upload image"
                  folder={`karsog-hub/${(section || title).toLowerCase()}`}
                  onUploaded={(url) => setFormState({ ...formState, [field.name]: url })}
                />
              </div>
            );
          }

          if (field.type === 'images') {
            return (
              <div key={field.name} className="grid gap-2">
                <label className="text-sm">
                  {field.label}
                  <textarea
                    className="input mt-1"
                    rows={3}
                    value={String(currentValue)}
                    placeholder={field.placeholder || 'Comma separated URLs'}
                    onChange={(event) => setFormState({ ...formState, [field.name]: event.target.value })}
                  />
                </label>
                <ImageUploader
                  label="Upload and add"
                  folder={`karsog-hub/${(section || title).toLowerCase()}`}
                  onUploaded={(url) => {
                    const current = parseCsv(formState[field.name]);
                    setFormState({ ...formState, [field.name]: [...current, url].join(', ') });
                  }}
                />
              </div>
            );
          }

          if (field.type === 'select') {
            return (
              <label key={field.name} className="text-sm">
                {field.label}
                <select
                  className="input mt-1"
                  value={String(currentValue)}
                  onChange={(event) => setFormState({ ...formState, [field.name]: event.target.value })}
                >
                  {(field.options || []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            );
          }

          if (field.type === 'array') {
            return (
              <label key={field.name} className="text-sm">
                {field.label}
                <input
                  className="input mt-1"
                  type="text"
                  value={toCsv(currentValue)}
                  placeholder={field.placeholder}
                  onChange={(event) => setFormState({ ...formState, [field.name]: event.target.value })}
                />
              </label>
            );
          }

          return (
            <label key={field.name} className="text-sm">
              {field.label}
              <input
                className="input mt-1"
                type={field.type === 'number' ? 'number' : 'text'}
                value={String(currentValue)}
                placeholder={field.placeholder}
                onChange={(event) => setFormState({ ...formState, [field.name]: event.target.value })}
              />
            </label>
          );
        })}

        <button className="btn-primary" type="submit">
          {editingId ? 'Update' : 'Add'}
        </button>
        {message ? <p className="text-xs text-forest-700">{message}</p> : null}
      </form>

      <div className="grid gap-2 text-sm">
        {items.map((item) => (
          <div key={item._id} className="border border-slate-100 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{item.name}</p>
              <div className="flex items-center gap-2">
                <button
                  className="text-xs text-sky-700"
                  type="button"
                  onClick={() => {
                    setEditingId(item._id);

                    const next: Record<string, any> = { ...item };
                    fields.forEach((f) => {
                      if (f.type === 'array') next[f.name] = toCsv(item[f.name]);
                      if (f.type === 'images') next[f.name] = toCsv(item[f.name]);
                    });

                    setFormState(next);
                    setMessage('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Edit
                </button>
                <button className="text-xs text-red-600" type="button" onClick={() => handleDelete(item._id)}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
