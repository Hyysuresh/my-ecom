export interface Address {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  tag: 'HOME' | 'WORK' | 'OTHER';
}
