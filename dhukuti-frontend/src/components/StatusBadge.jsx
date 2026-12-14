const VARIANT_MAP = {
  active: 'success',
  approved: 'success',
  recommended: 'success',
  good: 'success',
  paid: 'success',
  collected: 'success',
  reconciled: 'success',
  deposit: 'success',

  pending: 'warning',
  manual_review: 'warning',
  'manual review': 'warning',
  'watch list': 'warning',
  due: 'warning',
  interest: 'accent',

  rejected: 'danger',
  not_recommended: 'danger',
  'not recommended': 'danger',
  substandard: 'danger',
  doubtful: 'danger',
  bad: 'danger',
  overdue: 'danger',
  withdrawal: 'danger',
  tax: 'inactive',

  inactive: 'inactive',
  reversal: 'inactive',
};

export default function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const variant = VARIANT_MAP[key] || 'inactive';
  return <span className={`dhk-badge dhk-badge-${variant}`}>{label || status}</span>;
}
