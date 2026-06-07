import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Account } from '@/types';
import {
  fetchCustomerProfile,
  googleLoginCustomer,
  loginCustomer,
  logoutCustomer,
  signUpCustomer,
} from '@/lib/api';

interface AuthState {
  account: Account | null;
  token: string | null;
  loading: boolean;
  signUp: (payload: { name: string; email: string; phone?: string; password: string }) => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<void>;
  loginWithGoogle: (payload: { name: string; email: string; avatar?: string }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      account: null,
      token: null,
      loading: false,

      signUp: async (payload) => {
        set({ loading: true });
        try {
          const res = await signUpCustomer(payload);
          set({ account: res.account, token: res.token });
        } finally {
          set({ loading: false });
        }
      },

      login: async (payload) => {
        set({ loading: true });
        try {
          const res = await loginCustomer(payload);
          set({ account: res.account, token: res.token });
        } finally {
          set({ loading: false });
        }
      },

      loginWithGoogle: async (payload) => {
        set({ loading: true });
        try {
          const res = await googleLoginCustomer(payload);
          set({ account: res.account, token: res.token });
        } finally {
          set({ loading: false });
        }
      },

      refreshProfile: async () => {
        const token = get().token;
        if (!token) return;
        const account = await fetchCustomerProfile(token);
        set({ account });
      },

      logout: async () => {
        const token = get().token;
        if (token) {
          try {
            await logoutCustomer(token);
          } catch {
            // Local sign out should still complete if the API is unavailable.
          }
        }
        set({ account: null, token: null });
      },
    }),
    {
      name: 'surmuk-customer-auth',
      partialize: (state) => ({ account: state.account, token: state.token }),
    }
  )
);
