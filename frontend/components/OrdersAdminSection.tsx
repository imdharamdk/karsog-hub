'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;

type UpdateState = {
  status: string;
  adminNote: string;
};

export default function OrdersAdminSection() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [updates, setUpdates] = useState<Record<string, UpdateState>>({});
  const emptyFilters = {
    query: '',
    status: 'all',
    payment: 'all',
    letter: '',
    dateFrom: '',
    dateTo: '',
    minTotal: '',
    maxTotal: ''
  };
  const [draftFilters, setDraftFilters] = useState(emptyFilters);
  const [activeFilters, setActiveFilters] = useState(emptyFilters);
  const [autoApply, setAutoApply] = useState(true);

  const fetchItems = async () => {
    const res = await fetch('/api/orders', {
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

  const updateFor = (item: any) =>
    updates[item._id] || {
      status: item.status || 'pending',
      adminNote: item.adminNote || ''
    };

  const handleChange = (id: string, next: UpdateState) => {
    setUpdates((prev) => ({ ...prev, [id]: next }));
  };

  const handleUpdate = async (item: any) => {
    setMessage('');
    const current = updateFor(item);
    const res = await fetch(`/api/orders/${item._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user?.token ?? ''}`
      },
      body: JSON.stringify({ status: current?.status, adminNote: current?.adminNote })
    });
    if (res.ok) {
      setMessage('Order updated');
      fetchItems();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data?.error ?? 'Failed to update');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this order?')) return;
    const res = await fetch(`/api/orders/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user?.token ?? ''}` }
    });
    if (res.ok) {
      fetchItems();
    }
  };

  const sorted = useMemo(() => {
    return [...items].sort((a, b) => {
      const ad = new Date(a.createdAt || 0).getTime();
      const bd = new Date(b.createdAt || 0).getTime();
      return bd - ad;
    });
  }, [items]);

  useEffect(() => {
    if (autoApply) {
      setActiveFilters(draftFilters);
    }
  }, [autoApply, draftFilters]);

  const filtered = useMemo(() => {
    const q = activeFilters.query.trim().toLowerCase();
    const letter = activeFilters.letter.trim().toLowerCase();
    const min = Number(activeFilters.minTotal);
    const max = Number(activeFilters.maxTotal);
    const hasMin = Number.isFinite(min) && activeFilters.minTotal !== '';
    const hasMax = Number.isFinite(max) && activeFilters.maxTotal !== '';
    const fromDate = activeFilters.dateFrom
      ? new Date(`${activeFilters.dateFrom}T00:00:00`).getTime()
      : null;
    const toDate = activeFilters.dateTo
      ? new Date(`${activeFilters.dateTo}T23:59:59`).getTime()
      : null;
    return sorted.filter((item) => {
      const matchesStatus =
        activeFilters.status === 'all' || item.status === activeFilters.status;
      const matchesPayment =
        activeFilters.payment === 'all' ||
        (item.paymentMode || 'COD') === activeFilters.payment;
      const name = String(item.customerName || '').trim().toLowerCase();
      const matchesLetter = !letter || name.startsWith(letter);

      const createdAt = item.createdAt ? new Date(item.createdAt).getTime() : null;
      const matchesFrom = fromDate == null || (createdAt != null && createdAt >= fromDate);
      const matchesTo = toDate == null || (createdAt != null && createdAt <= toDate);

      const total = Number(item.total);
      const matchesMin = !hasMin || (Number.isFinite(total) && total >= min);
      const matchesMax = !hasMax || (Number.isFinite(total) && total <= max);

      const baseMatch =
        matchesStatus && matchesPayment && matchesLetter && matchesFrom && matchesTo && matchesMin && matchesMax;
      if (!q) return baseMatch;
      const haystack = [
        item.customerName,
        item.phone,
        item.address,
        item.paymentMode,
        ...(item.items || []).map((orderItem: any) => orderItem.name)
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return baseMatch && haystack.includes(q);
    });
  }, [sorted, activeFilters]);

  const applyFilters = () => {
    setActiveFilters(draftFilters);
  };

  const resetFilters = () => {
    setDraftFilters(emptyFilters);
    setActiveFilters(emptyFilters);
  };

  const setFilterValue = (next: Partial<typeof emptyFilters>) => {
    setDraftFilters((prev) => ({ ...prev, ...next }));
    setActiveFilters((prev) => ({ ...prev, ...next }));
  };

  const filterChips = [
    activeFilters.query
      ? {
          key: 'query',
          label: `Search: ${activeFilters.query}`,
          clear: () => setFilterValue({ query: '' })
        }
      : null,
    activeFilters.status !== 'all'
      ? {
          key: 'status',
          label: `Status: ${activeFilters.status}`,
          clear: () => setFilterValue({ status: 'all' })
        }
      : null,
    activeFilters.payment !== 'all'
      ? {
          key: 'payment',
          label: `Payment: ${activeFilters.payment}`,
          clear: () => setFilterValue({ payment: 'all' })
        }
      : null,
    activeFilters.letter
      ? {
          key: 'letter',
          label: `Name: ${activeFilters.letter.toUpperCase()}`,
          clear: () => setFilterValue({ letter: '' })
        }
      : null,
    activeFilters.dateFrom || activeFilters.dateTo
      ? {
          key: 'date',
          label: `Date: ${activeFilters.dateFrom || 'Any'} → ${activeFilters.dateTo || 'Any'}`,
          clear: () => setFilterValue({ dateFrom: '', dateTo: '' })
        }
      : null,
    activeFilters.minTotal || activeFilters.maxTotal
      ? {
          key: 'total',
          label: `Total: ${activeFilters.minTotal || 'Any'} → ${activeFilters.maxTotal || 'Any'}`,
          clear: () => setFilterValue({ minTotal: '', maxTotal: '' })
        }
      : null
  ].filter(Boolean) as Array<{ key: string; label: string; clear: () => void }>;

  return (
    <div className="card p-6 grid gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-forest-700">Orders</h3>
        <button className="text-xs text-forest-700" onClick={fetchItems}>
          Refresh
        </button>
      </div>

      {message ? <p className="text-xs text-forest-700">{message}</p> : null}

      <div className="grid gap-2 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
        <label className="text-xs text-slate-600">
          Search
          <input
            className="input mt-1"
            placeholder="Name, phone, product, address"
            value={draftFilters.query}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, query: e.target.value }))}
          />
        </label>
        <label className="text-xs text-slate-600">
          Status
          <select
            className="input mt-1"
            value={draftFilters.status}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, status: e.target.value }))}
          >
            <option value="all">All</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <div className="flex gap-2 md:mt-6">
          {!autoApply ? (
            <button type="button" className="btn-primary h-10" onClick={applyFilters}>
              Apply
            </button>
          ) : null}
          <button type="button" className="btn-outline h-10" onClick={resetFilters}>
            Reset
          </button>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-600 md:mt-6">
          <input
            type="checkbox"
            checked={autoApply}
            onChange={(e) => setAutoApply(e.target.checked)}
          />
          Auto-apply filters
        </label>
      </div>

      <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-slate-600">
          Payment mode
          <select
            className="input mt-1"
            value={draftFilters.payment}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, payment: e.target.value }))}
          >
            <option value="all">All</option>
            <option value="COD">COD</option>
          </select>
        </label>
        <label className="text-xs text-slate-600">
          Customer name starts with
          <input
            className="input mt-1"
            placeholder="A"
            maxLength={1}
            value={draftFilters.letter}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, letter: e.target.value }))}
          />
        </label>
        <label className="text-xs text-slate-600">
          Date from
          <input
            className="input mt-1"
            type="date"
            value={draftFilters.dateFrom}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, dateFrom: e.target.value }))}
          />
        </label>
        <label className="text-xs text-slate-600">
          Date to
          <input
            className="input mt-1"
            type="date"
            value={draftFilters.dateTo}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, dateTo: e.target.value }))}
          />
        </label>
        <label className="text-xs text-slate-600">
          Min total (₹)
          <input
            className="input mt-1"
            type="number"
            min={0}
            value={draftFilters.minTotal}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, minTotal: e.target.value }))}
          />
        </label>
        <label className="text-xs text-slate-600">
          Max total (₹)
          <input
            className="input mt-1"
            type="number"
            min={0}
            value={draftFilters.maxTotal}
            onChange={(e) => setDraftFilters((prev) => ({ ...prev, maxTotal: e.target.value }))}
          />
        </label>
      </div>

      {filterChips.length ? (
        <div className="flex flex-wrap gap-2">
          {filterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="px-3 py-1 rounded-full border border-forest-200 text-forest-700 text-xs"
              onClick={chip.clear}
              title="Clear filter"
            >
              {chip.label} ×
            </button>
          ))}
        </div>
      ) : null}

      <p className="text-xs text-slate-500">
        Showing {filtered.length} of {sorted.length} orders
      </p>

      <div className="grid gap-3 text-sm">
        {filtered.map((item) => {
          const current = updateFor(item);
          return (
            <div key={item._id} className="border border-slate-100 rounded-xl p-4 grid gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{item.customerName}</p>
                  <p className="text-xs text-slate-600">{item.phone}</p>
                  <p className="text-xs text-slate-500">{item.address}</p>
                  <p className="text-xs text-slate-500">
                    Total: ₹{item.total} • {item.paymentMode || 'COD'} • {item.status || 'pending'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Unknown date'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="text-xs text-sky-700" onClick={() => handleUpdate(item)}>
                    Update
                  </button>
                  <button className="text-xs text-red-600" onClick={() => handleDelete(item._id)}>
                    Delete
                  </button>
                </div>
              </div>

              <div className="grid gap-2">
                <label className="text-xs text-slate-600">
                  Status
                  <select
                    className="input mt-1"
                    value={current.status}
                    onChange={(e) =>
                      handleChange(item._id, { ...current, status: e.target.value })
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs text-slate-600">
                  Admin note
                  <input
                    className="input mt-1"
                    value={current.adminNote}
                    onChange={(e) =>
                      handleChange(item._id, { ...current, adminNote: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="grid gap-1 text-xs text-slate-600">
                {item.items?.map((orderItem: any, idx: number) => (
                  <p key={`${item._id}-${idx}`}>
                    {orderItem.name} × {orderItem.quantity} • ₹{orderItem.price}
                  </p>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
