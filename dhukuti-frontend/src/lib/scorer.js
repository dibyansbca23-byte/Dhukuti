import { round2 } from './money';

/**
 * Rule-based Loan Eligibility Scorer fallback (Section 3.3.4, Table 12)
 */
export function calculateEligibilityScore({
  amount,
  tenure,
  monthlyIncome,
  collateralValue,
  monthsAsMember = 0,
  monthsWithDepositLast12 = 0,
  onTimeEmis = 0,
  totalPastEmis = 0,
  existingEmis = 0,
  savingsBalance = 0,
  annualRate = 12,
  savingsMultiplier = 3,
}) {
  const loanAmount = Number(amount) || 0;
  const n = Number(tenure) || 12;
  const income = Number(monthlyIncome) || 0;
  const collateral = Number(collateralValue) || 0;

  // Compute new EMI for burden ratio
  const r = annualRate / 12 / 100;
  let newEmi = 0;
  if (loanAmount > 0 && n > 0) {
    if (r === 0) {
      newEmi = loanAmount / n;
    } else {
      const f = Math.pow(1 + r, n);
      newEmi = (loanAmount * r * f) / (f - 1);
    }
  }
  const roundedNewEmi = Math.round(newEmi);

  // 1. Repayment history (max 30)
  const repaymentPoints =
    totalPastEmis <= 0 ? 15 : round2((onTimeEmis / totalPastEmis) * 30);

  // 2. Saving regularity (max 25)
  const savingPoints = round2(
    (Math.min(Math.max(monthsWithDepositLast12, 0), 12) / 12) * 25
  );

  // 3. Membership duration (max 20)
  const membershipPoints = round2(
    (Math.min(Math.max(monthsAsMember, 0), 24) / 24) * 20
  );

  // 4. Collateral coverage (max 15)
  const collateralRatio = loanAmount > 0 ? collateral / loanAmount : 0;
  const collateralPoints = round2((Math.min(collateralRatio, 1.5) / 1.5) * 15);

  // 5. Repayment burden (max 10)
  const totalBurden = existingEmis + roundedNewEmi;
  const burdenRatio = income > 0 ? totalBurden / income : 1;
  let burdenPoints = 0;
  if (income > 0) {
    if (burdenRatio <= 0.3) burdenPoints = 10;
    else if (burdenRatio <= 0.5) burdenPoints = 5;
    else burdenPoints = 0;
  }

  const total = round2(
    repaymentPoints +
      savingPoints +
      membershipPoints +
      collateralPoints +
      burdenPoints
  );

  let band = 'Not recommended';
  if (total >= 70) band = 'Recommended';
  else if (total >= 50) band = 'Manual review';

  const maxBySavings = round2(savingsMultiplier * savingsBalance);
  const maxByCollateral = round2(0.7 * collateral);
  const maxLoan = round2(Math.min(maxBySavings, maxByCollateral));

  return {
    total,
    band,
    newEmi: round2(newEmi),
    burdenPercent: income > 0 ? round2(burdenRatio * 100) : 100,
    maxLoan,
    maxBySavings,
    maxByCollateral,
    savingsMultiplier,
    factors: [
      { key: 'repayment_history', label: 'Repayment history', points: repaymentPoints, max: 30 },
      { key: 'saving_regularity', label: 'Saving regularity', points: savingPoints, max: 25 },
      { key: 'membership_duration', label: 'Membership duration', points: membershipPoints, max: 20 },
      { key: 'collateral_coverage', label: 'Collateral coverage', points: collateralPoints, max: 15 },
      { key: 'repayment_burden', label: 'Repayment burden', points: burdenPoints, max: 10 },
    ],
  };
}
