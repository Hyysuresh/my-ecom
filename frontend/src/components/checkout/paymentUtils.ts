export function formatCardNumberInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function formatCardExpiryInput(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCardCvvInput(value: string) {
  return value.replace(/\D/g, '').slice(0, 3);
}

export const NET_BANKING_OPTIONS = ['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'BOB', '+ More'];

export const WALLET_OPTIONS = ['Paytm Wallet', 'PhonePe Wallet', 'Mobikwik', 'Freecharge', 'Airtel Money'];

export function getEmiOptions(payableAmount: number) {
  return [
    { id: 'hdfc3', mo: `Rs. ${Math.round(payableAmount / 3)}/mo`, label: '3 months', bank: 'No Cost - HDFC' },
    { id: 'icici6', mo: `Rs. ${Math.round(payableAmount / 6)}/mo`, label: '6 months', bank: 'No Cost - ICICI' },
    { id: 'sbi12', mo: `Rs. ${Math.round((payableAmount + 200) / 12)}/mo`, label: '12 months', bank: 'Rs. 200 interest' },
  ];
}
