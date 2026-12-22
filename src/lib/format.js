export const WEIGHT_OPTIONS = [
  { grams: 250, label: '250g' },
  { grams: 500, label: '500g' },
  { grams: 1000, label: '1kg' },
];

export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function calcPackPrice(pricePerKg, weightGrams = 500) {
  return Math.round((Number(pricePerKg || 0) * Number(weightGrams || 500)) / 1000);
}

export function weightLabel(grams) {
  return Number(grams) === 1000 ? '1kg' : `${grams}g`;
}

export function buildWhatsAppUrl(whatsappNumber, message) {
  const digits = String(whatsappNumber || '').replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(message);
  if (digits.length >= 10) {
    const num = digits.length === 10 ? `91${digits}` : digits;
    return `https://wa.me/${num}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}
