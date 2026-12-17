const CURRENCY = { ar: 'ج.م', en: 'EGP' };

// Prices are stored in piasters (1 EGP = 100 piasters) and displayed in Egyptian pounds.
export function money(cents, lang = 'ar') {
  const amount = Number(cents || 0);
  const value = amount / 100;
  const hasFraction = Math.round(amount) % 100 !== 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
  return `${formatted} ${CURRENCY[lang] || CURRENCY.ar}`;
}

export const PART_TYPES = [
  'screen',
  'battery',
  'camera',
  'motherboard',
  'keyboard',
  'ssd',
  'ram',
  'gpu',
  'cpu',
  'other',
];

export const CONDITION_VALUES = ['working', 'minor_faults', 'broken', 'for_parts'];
export const CATEGORY_VALUES = ['phone', 'computer', 'other'];
export const GRADE_VALUES = ['A', 'B', 'C', 'for_parts'];

export const SUBMISSION_STATUS = {
  pending: { key: 'sub.pending', tone: 'warn' },
  inspection: { key: 'sub.inspection', tone: 'info' },
  offer_made: { key: 'sub.offer_made', tone: 'accent' },
  listed: { key: 'sub.listed', tone: 'good' },
  rejected: { key: 'sub.rejected', tone: 'bad' },
  paid: { key: 'sub.paid', tone: 'good' },
};

export const ORDER_STATUS = {
  paid: { key: 'order.paid', tone: 'info' },
  shipped: { key: 'order.shipped', tone: 'info' },
  delivered: { key: 'order.delivered', tone: 'accent' },
  completed: { key: 'order.completed', tone: 'good' },
  cancelled: { key: 'order.cancelled', tone: 'bad' },
};

export const PAYOUT_STATUS = {
  pending: { key: 'payout.pending', tone: 'warn' },
  eligible: { key: 'payout.eligible', tone: 'accent' },
  paid: { key: 'payout.paid', tone: 'good' },
  cancelled: { key: 'payout.cancelled', tone: 'bad' },
};

export const LISTING_STATUS = {
  active: { key: 'list.status.active', tone: 'good' },
  sold_out: { key: 'list.status.sold_out', tone: 'warn' },
  archived: { key: 'list.status.archived', tone: 'bad' },
};

// v1 fee rules — keep in sync with server/src/config.js
export const BUYER_FEE_RATE = 0.05;
export const SELLER_FEE_RATE = 0.1;
export const SHIPPING_CENTS = 7500;

export function calcBuyerFees(priceCents, quantity) {
  const item = priceCents * quantity;
  const fee = Math.round(item * BUYER_FEE_RATE);
  return { item, fee, shipping: SHIPPING_CENTS, total: item + fee + SHIPPING_CENTS };
}

export function formatDate(value, lang = 'ar') {
  if (!value) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      numberingSystem: 'latn',
    }).format(new Date(value));
  } catch {
    return new Date(value).toLocaleDateString();
  }
}
