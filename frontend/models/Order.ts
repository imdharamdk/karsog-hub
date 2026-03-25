export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type Order = {
  _id?: string;
  customerName: string;
  phone: string;
  address: string;
  notes?: string;
  items: OrderItem[];
  total: number;
  userId?: string | null;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  paymentMode: 'COD';
  createdAt?: Date;
};
