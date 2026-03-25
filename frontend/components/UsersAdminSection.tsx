'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

const roles = ['user', 'admin'] as const;

export default function UsersAdminSection() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<typeof roles[number]>('user');
  const [message, setMessage] = useState('');

  const fetchItems = async () => {
    const res = await fetch('/api/users', {
      cache: 'no-store',
      headers: { Authorization: `Bearer ${user?.token ?? ''}` }
    });
    const data = await res.json();
    setItems(data.items || []);
  };

  useEffect(() => {
    if (user?.token) {
      fetchItems();
    }
  }, [user?.token]);

  const startEdit = (item: any) => {
    setEditingId(item._id);
    setName(item.name || '');
    setEmail(item.email || '');
    setRole((item.role as typeof roles[number]) || 'user');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearForm = () => {
    setEditingId(null);
    setName('');
    setEmail('');
    setRole('user');
    setMessage('');
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) return;
    setMessage('');

    const res = await fetch(`/api/users/${editingId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user?.token ?? ''}`
      },
      body: JSON.stringify({ name, email, role })
    });

    if (res.ok) {
      setMessage('Updated successfully');
      fetchItems();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data?.error ?? 'Failed to update');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    const res = await fetch(`/api/users/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user?.token ?? ''}` }
    });
    if (res.ok) {
      fetchItems();
    }
  };

  return (
    <div className="card p-6 grid gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-forest-700">Users</h3>
        <button className="text-xs text-forest-700" onClick={clearForm}>
          Clear form
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3">
        <label className="text-sm">
          Name
          <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="text-sm">
          Email
          <input className="input mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="text-sm">
          Role
          <select className="input mt-1" value={role} onChange={(e) => setRole(e.target.value as any)}>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <button className="btn-primary" disabled={!editingId}>
          Update user
        </button>
        {message ? <p className="text-xs text-forest-700">{message}</p> : null}
        {!editingId ? <p className="text-xs text-slate-500">Select a user below to edit.</p> : null}
      </form>

      <div className="grid gap-2 text-sm">
        {items.map((item) => (
          <div key={item._id} className="border border-slate-100 rounded-xl p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{item.name || 'Unnamed user'}</p>
                <p className="text-xs text-slate-600">{item.email}</p>
                <p className="text-xs text-slate-500">UID: {item.uid}</p>
                <p className="text-xs text-slate-500">Role: {item.role || 'user'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="text-xs text-sky-700" onClick={() => startEdit(item)}>
                  Edit
                </button>
                <button className="text-xs text-red-600" onClick={() => handleDelete(item._id)}>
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
