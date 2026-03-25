'use client';

import Image from 'next/image';
import { addToCart } from '@/lib/cart';

export type Product = {
  _id?: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
};

export default function ProductCard({ product }: { product: Product }) {
  const handleAdd = () => {
    if (!product._id) return;
    addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  };

  const outOfStock = product.stock <= 0;

  return (
    <article className="card overflow-hidden">
      {product.image ? (
        <div className="relative h-44">
          <Image src={product.image} alt={product.name} fill sizes="(max-width: 768px) 100vw, 50vw" unoptimized className="object-cover" />
        </div>
      ) : (
        <div className="h-44 bg-gradient-to-br from-forest-200 to-sky-100" />
      )}
      <div className="p-5 grid gap-2">
        <h3 className="text-lg font-semibold text-forest-700">{product.name}</h3>
        <p className="text-sm text-slate-600">{product.description}</p>
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">INR {product.price}</span>
          <span className="text-xs text-slate-500">Stock: {product.stock}</span>
        </div>
        <button
          onClick={handleAdd}
          className="btn-outline text-xs"
          disabled={outOfStock}
        >
          {outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
