// ============================================================
// store/cart.ts  —  Surmuk Storefront
//
// Zustand-powered cart state with localStorage persistence.
// All currency values in INR (₹).
// ============================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;

  // Actions
  addItem:       (product: Product, option: string, quantity?: number) => void;
  removeItem:    (productId: string, option: string) => void;
  updateQuantity:(productId: string, option: string, quantity: number) => void;
  clearCart:     () => void;
  openCart:      () => void;
  closeCart:     () => void;
  toggleCart:    () => void;

  // Computed (derived)
  totalItems:    () => number;
  subtotal:      () => number;
  shippingCharge:() => number;
  total:         () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      // ── Mutations ──────────────────────────────────────────────────────

      addItem: (product, option, quantity = 1) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.product.id === product.id && item.selectedOption === option
          );

          if (existingIndex !== -1) {
            // Increment quantity if already in cart
            const updatedItems = [...state.items];
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: updatedItems[existingIndex].quantity + quantity,
            };
            return { items: updatedItems };
          }

          // Add new item
          return { items: [...state.items, { product, quantity, selectedOption: option }] };
        });
      },

      removeItem: (productId, option) => {
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.product.id === productId && item.selectedOption === option)
          ),
        }));
      },

      updateQuantity: (productId, option, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId, option);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId && item.selectedOption === option
              ? { ...item, quantity }
              : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      openCart:   () => set({ isOpen: true }),
      closeCart:  () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      // ── Computed ───────────────────────────────────────────────────────

      totalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),

      subtotal: () =>
        get().items.reduce((acc, item) => acc + item.product.price * item.quantity, 0),

      shippingCharge: () => {
        const sub = get().subtotal();
        return sub === 0 ? 0 : sub >= 999 ? 0 : 99;
      },

      total: () => get().subtotal() + get().shippingCharge(),
    }),
    {
      name: 'surmuk-cart',           // localStorage key
      partialize: (state) => ({ items: state.items }), // don't persist isOpen
    }
  )
);
