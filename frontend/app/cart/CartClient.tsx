'use client';

import { useEffect, useState } from 'react';
import { CartItem, clearCart, getCart, saveCart } from '@/lib/cart';

type CartCopy = {
  title: string;
  emptyMessage: string;
  checkoutTitle: string;
  successMessage: string;
};

export default function CartClient({ copy }: { copy: CartCopy }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setItems(getCart());
  }, []);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const updateQuantity = (productId: string, quantity: number) => {
    const updated = items.map((item) => (item.productId === productId ? { ...item, quantity } : item));
    setItems(updated);
    saveCart(updated);
  };

  const handleCheckout = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    const form = new FormData(event.currentTarget);
    const payload = {
      customerName: form.get('name'),
      phone: form.get('phone'),
      address: form.get('address'),
      notes: form.get('notes'),
      items,
      total
    };

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      clearCart();
      setItems([]);
      setMessage(copy.successMessage);
      event.currentTarget.reset();
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage(data?.error ?? 'Something went wrong. Try again.');
    }

    setLoading(false);
  };

  return (
    <section className="section-wrap py-12">
      <h1 className="text-3xl font-display">{copy.title}</h1>

      {items.length === 0 ? (
        <p className="mt-4 text-slate-600">{copy.emptyMessage}</p>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="card p-6">
            <h2 className="text-xl font-semibold">Items</h2>
            <div className="mt-4 grid gap-4">
              {items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-slate-500">INR {item.price} each</p>
                  </div>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(event) => updateQuantity(item.productId, Number(event.target.value))}
                    className="input w-24"
                  />
                </div>
              ))}
            </div>
            <div className="mt-6 text-right font-semibold">Total: INR {total}</div>
          </div>

          <form onSubmit={handleCheckout} className="card p-6 grid gap-4">
            <h2 className="text-xl font-semibold">{copy.checkoutTitle}</h2>
            <input name="name" className="input" placeholder="Full name" required />
            <input name="phone" className="input" placeholder="Phone number" required />
            <textarea name="address" className="input" placeholder="Full address" rows={3} required />
            <textarea name="notes" className="input" placeholder="Optional notes" rows={2} />
            <button className="btn-primary" disabled={loading}>
              {loading ? 'Placing order...' : 'Place COD Order'}
            </button>
            {message ? <p className="text-sm text-forest-700">{message}</p> : null}
          </form>
        </div>
      )}
    </section>
  );
}
