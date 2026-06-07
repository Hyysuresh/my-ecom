// ============================================================
// types/index.ts  —  Surmuk Storefront Shared Types
// ============================================================

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  old_price: number | null;
  category: 'jewelry' | 'clothing' | 'makeup';
  image: string;
  alt_image: string;
  gallery_images?: string | null;
  badge: string | null;
  sizes: string | null;   // JSON string of string[]
  shades: string | null;  // JSON string of Shade[]
  stock: number;
  is_active: 1 | 0;
  created_at: string;
  updated_at: string;
}

export interface Shade {
  name: string;
  hex: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedOption: string; // size name or shade name
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  option: string;
  image: string;
}

export type PaymentMethod = 'card' | 'upi' | 'cod';
export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface Order {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  items: string;
  subtotal: number;
  shipping_charge: number;
  total: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  transaction_ref: string | null;
  created_at: string;
  updated_at: string;
}

export type AccountRole = 'customer' | 'admin';
export type AuthProvider = 'manual' | 'google';

export interface Account {
  id: string;
  role: AccountRole;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  provider: AuthProvider;
  created_at: string;
  updated_at: string;
}
