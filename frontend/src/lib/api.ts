// ============================================================
// lib/api.ts  —  Surmuk Storefront
//
// Centralised API service layer using axios.
// All backend communication goes through this module
// so base URL is maintained in a single place.
// ============================================================

import axios from 'axios';
import type { Product, Order, OrderItem, PaymentMethod } from '@/types';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// ---------------------------------------------------------------------------
// Products API
// ---------------------------------------------------------------------------

export interface ProductsParams {
  page?: number;
  limit?: number;
  category?: 'jewelry' | 'clothing' | 'makeup' | '';
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedProducts {
  success: boolean;
  data: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function fetchProducts(params: ProductsParams = {}): Promise<PaginatedProducts> {
  const { data } = await apiClient.get<PaginatedProducts>('/api/products', { params });
  return data;
}

export async function fetchProductById(id: string): Promise<Product> {
  const { data } = await apiClient.get<{ success: boolean; data: Product }>(`/api/products/${id}`);
  return data.data;
}

// ---------------------------------------------------------------------------
// Orders API
// ---------------------------------------------------------------------------

export interface PlaceOrderPayload {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  items: OrderItem[];
  payment_method: PaymentMethod;
}

export interface PlaceOrderResponse {
  orderId: string;
  paymentStatus: string;
  transactionRef: string | null;
}

export async function placeOrder(payload: PlaceOrderPayload): Promise<PlaceOrderResponse> {
  const { data } = await apiClient.post<{ success: boolean; data: PlaceOrderResponse }>('/api/orders', payload);
  return data.data;
}
