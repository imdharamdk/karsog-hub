export type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

const STORAGE_KEY = 'karsog_cart';

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function addToCart(item: CartItem) {
  const current = getCart();
  const existing = current.find((cartItem) => cartItem.productId === item.productId);
  if (existing) {
    existing.quantity += item.quantity;
    saveCart([...current]);
    return;
  }
  saveCart([...current, item]);
}

export function clearCart() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
