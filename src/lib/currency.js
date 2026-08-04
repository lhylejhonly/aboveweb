export const CURRENCY_CODE = 'PHP';
export const CURRENCY_LABEL = 'PHP';

export function formatCurrency(value, options = {}) {
  const { maximumFractionDigits = 2, minimumFractionDigits = 2 } = options;
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: CURRENCY_CODE,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(Number(value || 0));
}
