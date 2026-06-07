'use client';

import { Address } from './types';

interface AddressSelectorProps {
  addresses: Address[];
  selectedAddressIndex: number;
  setSelectedAddressIndex: (idx: number) => void;
  setShowAddAddressForm: (show: boolean) => void;
  contactEmail: string;
  setContactEmail: (email: string) => void;
  onRemoveAddress: (id: string) => void;
}

export default function AddressSelector({
  addresses,
  selectedAddressIndex,
  setSelectedAddressIndex,
  setShowAddAddressForm,
  contactEmail,
  setContactEmail,
  onRemoveAddress,
}: AddressSelectorProps) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>
          <span className={`badge-num ${addresses.length > 0 ? 'done' : 'active'}`}>
            {addresses.length > 0 ? '✓' : '1'}
          </span>
          Delivery Address
        </h3>
        <button type="button" onClick={() => setShowAddAddressForm(true)} className="link-btn">
          ADD NEW
        </button>
      </div>

      <div className="card-body">
        {addresses.length === 0 ? (
          <div className="empty-address">
            <div>
              <h4>No saved delivery address</h4>
              <p>Add your first address. New accounts should only show addresses entered by that user.</p>
            </div>
            <button type="button" onClick={() => setShowAddAddressForm(true)} className="verify-btn primary-action">
              ADD ADDRESS
            </button>
          </div>
        ) : (
          <div className="addr-grid">
            {addresses.map((addr, idx) => (
              <div
                key={addr.id}
                className={`addr-box ${selectedAddressIndex === idx ? 'selected' : ''}`}
                onClick={() => setSelectedAddressIndex(idx)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') setSelectedAddressIndex(idx);
                }}
              >
                <div className="radio-dot" />
                <button
                  type="button"
                  className="addr-remove"
                  onClick={(event) => {
                    event.stopPropagation();
                    onRemoveAddress(addr.id);
                  }}
                >
                  REMOVE
                </button>
                <div className="name">
                  {addr.name}
                  <span className="tag">{addr.tag}</span>
                </div>
                <div className="addr">
                  {addr.address},<br />
                  {addr.city}, {addr.state} - {addr.pincode}
                </div>
                <div className="phone">{addr.phone}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 11, fontWeight: 600, color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Email Address (for order updates) *
          </label>
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="customer@example.com"
            style={{
              border: '1px solid #ddd',
              borderRadius: 6,
              padding: '10px 14px',
              fontSize: 13,
              color: '#282c3f',
              outline: 'none',
              maxWidth: 350,
            }}
          />
        </div>
      </div>
    </div>
  );
}
