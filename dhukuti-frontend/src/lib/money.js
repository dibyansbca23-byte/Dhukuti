const inrFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a numeric amount in Nepali/Indian grouping: Rs. 1,00,000.00
 */
export function formatMoney(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'Rs. 0.00';
  const sign = num < 0 ? '-' : '';
  return `${sign}Rs. ${inrFormatter.format(Math.abs(num))}`;
}

export function round2(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}
