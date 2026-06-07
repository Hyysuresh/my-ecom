'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Address } from './types';
import { INDIAN_STATES } from './constants';

interface AddAddressFormProps {
  onSave: (addr: Address) => void;
  onCancel: () => void;
  defaultName?: string;
  defaultEmail?: string;
  defaultPhone?: string;
}

export default function AddAddressForm({
  onSave,
  onCancel,
  defaultName = '',
  defaultEmail = '',
  defaultPhone = '',
}: AddAddressFormProps) {
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone || '');
  const [email, setEmail] = useState(defaultEmail);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Rajasthan');
  const [pincode, setPincode] = useState('');
  const [tag, setTag] = useState<'HOME' | 'WORK' | 'OTHER'>('HOME');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim() || !address.trim() || !city.trim() || !pincode.trim()) {
      toast.error('Please fill all address fields.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      toast.error('Please enter a valid mobile number.');
      return;
    }
    if (!email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (pincode.length !== 6) {
      toast.error('Please enter a valid 6-digit pincode.');
      return;
    }

    onSave({
      id: `addr-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      city: city.trim(),
      state,
      pincode,
      tag,
    });
  };

  return (
    <div className="card">
      <div className="card-head">
        <h3>
          <span className="badge-num active">+</span>
          Add New Delivery Address
        </h3>
        <button type="button" onClick={onCancel} className="link-btn">
          CANCEL
        </button>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit} className="card-inputs address-form-grid">
          <div className="inp-group full">
            <label>Full Name *</label>
            <input type="text" placeholder="Enter full name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="inp-group">
            <label>Mobile Number *</label>
            <input
              type="tel"
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, '').slice(0, 16))}
              required
            />
          </div>

          <div className="inp-group">
            <label>Email Address *</label>
            <input type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="inp-group full">
            <label>Street Address *</label>
            <input type="text" placeholder="House no, street, locality" value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>

          <div className="inp-group">
            <label>City *</label>
            <input type="text" placeholder="Jaipur" value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>

          <div className="inp-group">
            <label>Pincode *</label>
            <input
              type="text"
              placeholder="302021"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              required
            />
          </div>

          <div className="inp-group">
            <label>State *</label>
            <select value={state} onChange={(e) => setState(e.target.value)}>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="inp-group">
            <label>Address Tag *</label>
            <div className="tag-row">
              {(['HOME', 'WORK', 'OTHER'] as const).map((item) => (
                <label key={item}>
                  <input type="radio" checked={tag === item} onChange={() => setTag(item)} />
                  {item}
                </label>
              ))}
            </div>
          </div>

          <div className="inp-group full form-actions">
            <button type="submit" className="verify-btn primary-action">
              SAVE ADDRESS
            </button>
            <button type="button" className="verify-btn secondary-action" onClick={onCancel}>
              CANCEL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
