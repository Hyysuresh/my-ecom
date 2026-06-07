import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import type { Account } from '@/types';
import type { Address } from '@/components/checkout/types';
import { MAX_SAVED_ADDRESSES } from '@/components/checkout/constants';

const GUEST_ADDRESS_KEY = 'surmuk-addresses-guest';

function getAddressKey(account?: Account | null) {
  return `surmuk-addresses-${account?.id || account?.email || 'guest'}`;
}

function normalizeSavedAddresses(value: string | null): Address[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as Array<Partial<Address>>;
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((addr) => addr.name && addr.phone && addr.email && addr.address && addr.city && addr.state && addr.pincode)
      .map((addr, index) => ({
        id: addr.id || `addr-saved-${index}-${Date.now()}`,
        name: String(addr.name),
        phone: String(addr.phone),
        email: String(addr.email),
        address: String(addr.address),
        city: String(addr.city),
        state: String(addr.state),
        pincode: String(addr.pincode),
        tag: addr.tag === 'WORK' || addr.tag === 'OTHER' ? addr.tag : 'HOME',
      }));
  } catch {
    return [];
  }
}

export function useCheckoutAddresses(account?: Account | null) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState<number>(-1);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [contactEmail, setContactEmail] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = normalizeSavedAddresses(window.localStorage.getItem(getAddressKey(account)));
    setAddresses(saved);
    setSelectedAddressIndex(saved.length > 0 ? 0 : -1);
    setContactEmail(saved[0]?.email || account?.email || '');
    setShowAddAddressForm(saved.length === 0);
    setHydrated(true);
  }, [account?.id, account?.email]);

  useEffect(() => {
    if (!hydrated) return;
    const currentKey = getAddressKey(account);
    window.localStorage.setItem(currentKey, JSON.stringify(addresses));
    if (currentKey !== GUEST_ADDRESS_KEY && account) {
      window.localStorage.removeItem(GUEST_ADDRESS_KEY);
    }
  }, [addresses, hydrated, account]);

  useEffect(() => {
    if (addresses[selectedAddressIndex]) {
      setContactEmail(addresses[selectedAddressIndex].email);
    }
  }, [selectedAddressIndex, addresses]);

  const saveAddress = (newAddress: Address) => {
    if (addresses.length >= MAX_SAVED_ADDRESSES) {
      toast.error(`You can save up to ${MAX_SAVED_ADDRESSES} delivery addresses.`);
      return;
    }

    const updated = [...addresses, newAddress];
    setAddresses(updated);
    setSelectedAddressIndex(updated.length - 1);
    setShowAddAddressForm(false);
    toast.success('New Address Added & Selected!');
  };

  const removeAddress = (addressId: string) => {
    const updated = addresses.filter((addr) => addr.id !== addressId);
    setAddresses(updated);
    setSelectedAddressIndex(updated.length > 0 ? Math.min(selectedAddressIndex, updated.length - 1) : -1);

    if (updated.length === 0) {
      setShowAddAddressForm(true);
      setContactEmail(account?.email || '');
    }

    toast.success('Address removed');
  };

  return {
    addresses,
    selectedAddressIndex,
    setSelectedAddressIndex,
    showAddAddressForm,
    setShowAddAddressForm,
    contactEmail,
    setContactEmail,
    saveAddress,
    removeAddress,
  };
}
