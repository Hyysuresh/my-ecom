// ============================================================
// lib/api.ts  —  Surmuk Admin Dashboard
//
// Centralised API service for all admin operations.
// All functions are typed and handle errors gracefully.
// ============================================================

import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const adminClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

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
  sizes: string | null;
  shades: string | null;
  stock: number;
  is_active: 1 | 0;
  created_at: string;
  updated_at: string;
}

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
  payment_method: 'card' | 'upi' | 'cod';
  payment_status: 'pending' | 'paid' | 'failed';
  order_status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  transaction_ref: string | null;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  revenueToday: number;
  ordersToday: number;
  recentOrders: Order[];
  revenueByMonth: { month: string; revenue: number }[];
  ordersByCategory: { category: string; count: number }[];
}

export interface AdminAccount {
  id: string;
  role: 'admin';
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  provider: 'manual' | 'google';
  created_at: string;
  updated_at: string;
}

export interface AdminAuthResponse {
  token: string;
  account: AdminAccount;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  old_price?: number;
  category: 'jewelry' | 'clothing' | 'makeup';
  image: string;
  alt_image: string;
  gallery_images?: string[];
  badge?: string;
  sizes?: string;
  shades?: string;
  stock: number;
}

// ---------------------------------------------------------------------------
// Stats
// ---------------------------------------------------------------------------

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data } = await adminClient.get<{ success: boolean; data: DashboardStats }>('/api/stats/dashboard');
  return data.data;
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function fetchAllProducts(params: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  active?: string;
} = {}): Promise<PaginatedResponse<Product[]>> {
  const { data } = await adminClient.get<PaginatedResponse<Product[]>>('/api/products', { params: { ...params, active: 'false' } });
  return data;
}

export async function createProduct(formData: ProductFormData): Promise<Product> {
  const payload = {
    ...formData,
    sizes: formData.sizes
      ? formData.sizes.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined,
  };
  const { data } = await adminClient.post<{ success: boolean; data: Product }>('/api/products', payload);
  return data.data;
}

export async function updateProduct(id: string, formData: Partial<ProductFormData>): Promise<Product> {
  const payload = {
    ...formData,
    sizes: formData.sizes
      ? formData.sizes.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined,
  };
  const { data } = await adminClient.put<{ success: boolean; data: Product }>(`/api/products/${id}`, payload);
  return data.data;
}

export async function deleteProduct(id: string): Promise<void> {
  await adminClient.delete(`/api/products/${id}`);
}

export async function uploadProductImage(payload: {
  fileName: string;
  dataUrl: string;
}): Promise<{ url: string; fileName: string; mimeType: string; size: number }> {
  const { data } = await adminClient.post<{
    success: boolean;
    data: { url: string; fileName: string; mimeType: string; size: number };
  }>('/api/uploads/product-image', payload);
  return data.data;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export async function fetchAllOrders(params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
} = {}): Promise<PaginatedResponse<Order[]>> {
  const { data } = await adminClient.get<PaginatedResponse<Order[]>>('/api/orders', { params });
  return data;
}

export async function updateOrderStatus(
  id: string,
  order_status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
): Promise<Order> {
  const { data } = await adminClient.patch<{ success: boolean; data: Order }>(`/api/orders/${id}/status`, { order_status });
  return data.data;
}

// ---------------------------------------------------------------------------
// Admin Auth
// ---------------------------------------------------------------------------

export async function signUpAdmin(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}): Promise<AdminAuthResponse> {
  const { data } = await adminClient.post<{ success: boolean; data: AdminAuthResponse }>('/api/auth/signup', {
    ...payload,
    role: 'admin',
  });
  return data.data;
}

export async function loginAdmin(payload: { email: string; password: string }): Promise<AdminAuthResponse> {
  const { data } = await adminClient.post<{ success: boolean; data: AdminAuthResponse }>('/api/auth/login', {
    ...payload,
    role: 'admin',
  });
  return data.data;
}

export async function googleLoginAdmin(payload: {
  name: string;
  email: string;
  avatar?: string;
}): Promise<AdminAuthResponse> {
  const { data } = await adminClient.post<{ success: boolean; data: AdminAuthResponse }>('/api/auth/google', {
    ...payload,
    role: 'admin',
  });
  return data.data;
}

export async function fetchAdminProfile(token: string): Promise<AdminAccount> {
  const { data } = await adminClient.get<{ success: boolean; data: AdminAccount }>('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data.data;
}

export async function logoutAdmin(token: string): Promise<void> {
  await adminClient.post('/api/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } });
}
