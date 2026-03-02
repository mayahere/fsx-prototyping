import { mockFinancialStatements } from './src/utils/mockData.ts';

const statement = mockFinancialStatements[0]; // 2023
console.log(`Verifying Statement: ${statement.fiscalYear}`);

let allPassed = true;

statement.accounts.forEach(account => {
  // Verify Annual vs Quarters
  const annualVal = account.aggregatedValues.annual[0].value;
  const qSum = account.aggregatedValues.quarter.reduce((sum: number, q: { value: number }) => sum + q.value, 0);

  // Allow small float diff
  const diff = Math.abs(annualVal - qSum);
  if (diff > 0.1) {
    console.error(`[FAIL] ${account.name}: Annual (${annualVal}) != Sum Quarters (${qSum})`);
    allPassed = false;
  } else {
    // console.log(`[PASS] ${account.name}: Annual matches Quarters`);
  }

  // Verify Half vs Quarters
  const h1 = account.aggregatedValues.half.find((h: { period: string, value: number }) => h.period.startsWith('H1'))?.value || 0;
  const q1q2 = account.aggregatedValues.quarter.filter((q: { period: string, value: number }) => q.period.includes('Q1') || q.period.includes('Q2'))
    .reduce((sum: number, q: { value: number }) => sum + q.value, 0);

  if (Math.abs(h1 - q1q2) > 0.1) {
    console.error(`[FAIL] ${account.name}: H1 (${h1}) != Q1+Q2 (${q1q2})`);
    allPassed = false;
  }

  // Verify EBITDA calculation (Approx check)
  if (account.name === 'EBITDA') {
    const opIncome = statement.accounts.find(a => a.name === 'Operating Income')?.aggregatedValues.annual[0].value || 0;
    const da = statement.accounts.find(a => a.name === 'Depreciation & Amortization')?.aggregatedValues.annual[0].value || 0;

    if (Math.abs(account.aggregatedValues.annual[0].value - (opIncome + da)) > 0.1) {
      console.error(`[FAIL] EBITDA check failed: ${account.aggregatedValues.annual[0].value} != ${opIncome} + ${da}`);
      allPassed = false;
    }
  }
});

if (allPassed) {
  console.log("SUCCESS: All aggregation checks passed.");
} else {
  console.log("FAILURE: Some checks failed.");
  process.exit(1);
}
