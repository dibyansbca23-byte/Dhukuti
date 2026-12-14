const BS_MONTHS = [
  'Baisakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
];

// Month lengths for BS years 2080..2084 (aligned so 2083-01-01 = 2026-04-14 AD and 2083-06-07 = 2026-09-23 AD)
const BS_MONTH_DAYS = {
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};

// Reference anchor: 2080-01-01 BS == 2023-04-14 AD
const ANCHOR_AD_MS = Date.UTC(2023, 3, 14);
const ANCHOR_BS_YEAR = 2080;

export function adToBs(adDateStr) {
  if (!adDateStr) return '';
  const parts = adDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const targetMs = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  let diffDays = Math.round((targetMs - ANCHOR_AD_MS) / 86400000);

  if (diffDays < 0) return '';

  let year = ANCHOR_BS_YEAR;
  while (BS_MONTH_DAYS[year]) {
    const yearDays = BS_MONTH_DAYS[year].reduce((a, b) => a + b, 0);
    if (diffDays < yearDays) {
      for (let m = 0; m < 12; m++) {
        const md = BS_MONTH_DAYS[year][m];
        if (diffDays < md) {
          const day = diffDays + 1;
          return `${year}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        }
        diffDays -= md;
      }
    }
    diffDays -= yearDays;
    year += 1;
  }
  return '';
}

export function formatBsPretty(bsDateStr) {
  if (!bsDateStr) return '—';
  const parts = bsDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return bsDateStr;
  const [y, m, d] = parts;
  const monthName = BS_MONTHS[m - 1] || `M${m}`;
  return `${y} ${monthName} ${String(d).padStart(2, '0')}`;
}

export function getFiscalYearBs(bsDateStr) {
  if (!bsDateStr) return '2083/84';
  const [y, m] = bsDateStr.split('-').map(Number);
  if (!y || !m) return '2083/84';
  // Nepali fiscal year runs Shrawan (4) to Ashadh (3)
  if (m >= 4) {
    return `${y}/${String((y + 1) % 100).padStart(2, '0')}`;
  }
  return `${y - 1}/${String(y % 100).padStart(2, '0')}`;
}

export function todayDual() {
  const now = new Date();
  const ad = now.toISOString().slice(0, 10);
  const bs = adToBs(ad) || '2083-08-28';
  return { bs, ad };
}
