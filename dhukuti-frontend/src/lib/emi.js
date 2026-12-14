import { round2 } from './money';

/**
 * Reducing-balance EMI & full schedule (Section 3.3.1)
 */
export function calculateEmiSchedule(principal, annualRate, months) {
  const P = Number(principal);
  const n = Number(months);
  const rate = Number(annualRate);

  if (!(P > 0) || !(n > 0)) {
    return { emi: 0, totalInterest: 0, totalPayment: 0, schedule: [] };
  }

  const r = rate / 12 / 100;
  let rawEmi;
  if (r === 0) {
    rawEmi = P / n;
  } else {
    const factor = Math.pow(1 + r, n);
    rawEmi = (P * r * factor) / (factor - 1);
  }
  const emi = round2(rawEmi);

  let balance = round2(P);
  let totalInterest = 0;
  const schedule = [];

  for (let month = 1; month <= n; month++) {
    const opening = balance;
    const interest = round2(balance * r);
    let principalPart = round2(emi - interest);
    if (month === n) {
      principalPart = round2(balance);
    }
    const closing = round2(Math.max(0, balance - principalPart));
    const installmentAmount = round2(principalPart + interest);
    totalInterest = round2(totalInterest + interest);

    schedule.push({
      month,
      openingBalance: opening,
      emi: installmentAmount,
      interest,
      principal: principalPart,
      closingBalance: closing,
    });

    balance = closing;
  }

  return {
    emi,
    totalInterest,
    totalPayment: round2(P + totalInterest),
    schedule,
  };
}

/**
 * Late penalty (Section 3.3.5): overdue EMI * penalty rate * days late / 365
 */
export function calculatePenalty(overdueEmi, penaltyRatePercent, daysLate) {
  const emi = Number(overdueEmi);
  const rate = Number(penaltyRatePercent);
  const days = Number(daysLate);
  if (!(emi > 0) || !(rate >= 0) || !(days > 0)) return 0;
  return round2((emi * (rate / 100) * days) / 365);
}

/**
 * Fixed deposit maturity compounded quarterly (Section 3.3.3)
 */
export function calculateFdMaturity(principal, annualRatePercent, years) {
  const P = Number(principal);
  const R = Number(annualRatePercent);
  const t = Number(years);
  if (!(P > 0) || !(t > 0)) return 0;
  return round2(P * Math.pow(1 + R / (4 * 100), 4 * t));
}

/**
 * Overdue classification (Table 13)
 */
export function classifyLoanAging(daysOverdue) {
  const d = Number(daysOverdue) || 0;
  if (d <= 0) return 'Good';
  if (d <= 90) return 'Watch list';
  if (d <= 180) return 'Substandard';
  if (d <= 365) return 'Doubtful';
  return 'Bad';
}
