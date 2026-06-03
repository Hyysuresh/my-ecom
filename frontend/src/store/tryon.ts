// ============================================================
// store/tryon.ts  —  Surmuk Storefront
//
// Zustand-powered Virtual Try-On Mirror state.
// ============================================================

import { create } from 'zustand';
import type { Product } from '@/types';

interface TryOnState {
  isOpen: boolean;
  selectedProduct: Product | null;

  // Actions
  openTryOn: (product?: Product | null) => void;
  closeTryOn: () => void;
  toggleTryOn: (product?: Product | null) => void;
}

export const useTryOnStore = create<TryOnState>((set) => ({
  isOpen: false,
  selectedProduct: null,

  openTryOn: (product = null) => set({ isOpen: true, selectedProduct: product }),
  closeTryOn: () => set({ isOpen: false, selectedProduct: null }),
  toggleTryOn: (product = null) =>
    set((state) => ({
      isOpen: !state.isOpen,
      selectedProduct: !state.isOpen ? product : null,
    })),
}));
