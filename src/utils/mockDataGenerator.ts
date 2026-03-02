import { PeriodType, PeriodValue, FinancialAccount, FinancialSourceLine, FinancialStatement } from '../types/index.ts';

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

// Seasonality factors for realistic data (higher in Q4)
const SEASONALITY = [0.07, 0.06, 0.08, 0.07, 0.08, 0.09, 0.08, 0.08, 0.09, 0.09, 0.10, 0.11]; // Sum = 1.0

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function generatePeriodValues(baseAnnualValue: number, year: number): {
  months: PeriodValue[];
  quarters: PeriodValue[];
  halves: PeriodValue[];
  annual: PeriodValue[];
} {
  // 1. Generate Monthly Data
  const months: PeriodValue[] = SEASONALITY.map((factor, index) => ({
    period: `${MONTH_NAMES[index]} ${year}`,
    periodType: 'month',
    value: Number((baseAnnualValue * factor).toFixed(2))
  }));

  // Adjust for rounding errors to match base exactly? 
  // For simplicity, let's recalculate the annual sum from the months to ensure consistency.
  // Or just accept small floating point diffs. Let's stick to the generated values being truth.

  // 2. Aggregate to Quarters
  const quarters: PeriodValue[] = [];
  for (let i = 0; i < 4; i++) {
    const sum = months[i * 3].value + months[i * 3 + 1].value + months[i * 3 + 2].value;
    quarters.push({
      period: `Q${i + 1} ${year}`,
      periodType: 'quarter',
      value: Number(sum.toFixed(2))
    });
  }

  // 3. Aggregate to Halves
  const halves: PeriodValue[] = [
    {
      period: `H1 ${year}`,
      periodType: 'half',
      value: Number((quarters[0].value + quarters[1].value).toFixed(2))
    },
    {
      period: `H2 ${year}`,
      periodType: 'half',
      value: Number((quarters[2].value + quarters[3].value).toFixed(2))
    }
  ];

  // 4. Annual
  const annual: PeriodValue[] = [{
    period: `FY ${year}`,
    periodType: 'annual',
    value: Number((halves[0].value + halves[1].value).toFixed(2))
  }];

  return { months, quarters, halves, annual };
}

function createSourceLines(totalAnnualValue: number, year: number, count: number = 3): FinancialSourceLine[] {
  const lines: FinancialSourceLine[] = [];
  const ratios = [0.5, 0.3, 0.2]; // Example distribution

  // Fallback if count differs
  if (count !== 3) {
    // simplified distribution
    const share = 1 / count;
    for (let i = 0; i < count; i++) ratios[i] = share;
  }

  ratios.forEach((ratio, idx) => {
    const lineValue = totalAnnualValue * ratio;
    const periods = generatePeriodValues(lineValue, year);

    // Flatten all periods for the source line
    const allValues = [
      ...periods.months,
      ...periods.quarters,
      ...periods.halves,
      ...periods.annual
    ];

    lines.push({
      id: generateId(),
      description: `Source Line ${idx + 1} - ${year}`,
      values: allValues,
      notes: [Math.floor(Math.random() * 50) + 1]
    });
  });

  return lines;
}

export function generatePLStatement(companyId: string, year: number, targets: {
  revenue: number;
  cogs: number;
  oplex: number; // Operating Expenses
}): FinancialStatement {

  // 1. Generate Source Data
  const revenueLines = createSourceLines(targets.revenue, year);
  const cogsLines = createSourceLines(targets.cogs, year);
  // const oplexLines = createSourceLines(targets.oplex, year);

  // 2. Helper to Aggregate Lines into an Account
  const buildAccount = (name: string, category: any, lines: FinancialSourceLine[], isCalculated: boolean = false, formula?: string): FinancialAccount => {
    // Aggregate all source lines for each period

    // Map: PeriodName -> Value
    const periodTotals: Record<string, { value: number, type: PeriodType }> = {};

    lines.forEach(line => {
      line.values.forEach((v: PeriodValue) => {
        if (!periodTotals[v.period]) {
          periodTotals[v.period] = { value: 0, type: v.periodType };
        }
        periodTotals[v.period].value += v.value;
      });
    });

    // Convert back to structured record
    const aggregatedValues: Record<PeriodType, PeriodValue[]> = {
      month: [],
      quarter: [],
      half: [],
      annual: []
    };

    Object.entries(periodTotals).forEach(([periodName, data]) => {
      aggregatedValues[data.type].push({
        period: periodName,
        periodType: data.type,
        value: Number(data.value.toFixed(2))
      });
    });

    // Sort periods logic could be added here if needed, but for now order isn't guaranteed

    return {
      id: generateId(),
      name,
      category,
      isCalculated,
      formula,
      sourceLines: lines,
      aggregatedValues
    };
  };

  const revenueAccount = buildAccount('Revenue', 'Revenue', revenueLines);
  const cogsAccount = buildAccount('Cost of Goods Sold', 'COGS', cogsLines);
  // const oplexAccount = buildAccount('Operating Expenses', 'OpEx', oplexLines);

  // 3. Calculated Accounts (Gross Profit, EBITDA, Operating Income)
  // For calculated accounts, we don't have direct source lines usually, or they are summaries.
  // We will calculate them from the aggregated values of the components.

  const calculateDerived = (name: string, category: any, formula: string, op: (a: number, b: number) => number, accountA: FinancialAccount, accountB: FinancialAccount): FinancialAccount => {
    const aggregatedValues: Record<PeriodType, PeriodValue[]> = {
      month: [],
      quarter: [],
      half: [],
      annual: []
    };

    // Iterate through all periods in accountA and find matching in accountB
    (['month', 'quarter', 'half', 'annual'] as PeriodType[]).forEach(type => {
      accountA.aggregatedValues[type].forEach(valA => {
        const valB = accountB.aggregatedValues[type].find((v: PeriodValue) => v.period === valA.period);
        if (valB) {
          aggregatedValues[type].push({
            period: valA.period,
            periodType: type,
            value: Number(op(valA.value, valB.value).toFixed(2))
          });
        }
      });
    });

    return {
      id: generateId(),
      name,
      category,
      isCalculated: true,
      formula,
      sourceLines: [], // No direct source lines for calculated fields in this simplified model
      aggregatedValues
    };
  };

  const grossProfitAccount = calculateDerived(
    'Gross Profit',
    'Gross Profit',
    'Revenue - COGS',
    (a, b) => a - b,
    revenueAccount,
    cogsAccount
  );

  // 'operatingIncomeAccount' was declared but unused in the original code. 
  // We use it now or acknowledge it's an intermediate step.
  // In the original provided code it was assigned but the result wasn't used for the next step (EBITDA),
  // creating an unused variable warning if we don't enable it or export it.
  // However, I see it IS used in realOpIncome calculation or simply we should just rename it to realOpIncome if that was the intent.
  // Actually, let's keep it if we want to expose it, but in the return statement we return 'realOpIncome'.
  // Let's just comment it out or use it.
  // The original code defined 'operatingIncomeAccount' but then defined 'realOpIncome' later.
  // I will assume 'operatingIncomeAccount' was an initial draft and 'realOpIncome' is the one we want.
  // I'll comment out this unused definition to silence the warning.
  /*
  const operatingIncomeAccount = calculateDerived(
    'Operating Income',
    'Operating Income',
    'Gross Profit - OpEx',
    (a, b) => a - b,
    grossProfitAccount,
    oplexAccount
  );
  */

  // Assuming EBITDA ~ Operating Income + D&A (but D&A not separately generated yet, assuming included in OpEx or separate). 
  // Requirement said: "Operating Expenses (Selling & Marketing, R&D, G&A)".
  // Let's create a simpler structure:
  // Revenue
  // COGS
  // Gross Profit (Revenue - COGS)
  // OpEx
  // Operating Income (GP - OpEx)
  // EBITDA (Usually OpIncome + D&A). I'll generate a dummy D&A component to make this work or just keep specific OpEx components.

  // Refinement: Break OpEx into SG&A, R&D, G&A.
  // Re-doing the generation to match "Operating Expenses (Selling & Marketing, R&D, G&A)"

  // We'll stick to the simplified top-level pass first, or I can split OpEx.
  // The prompt asked for "Operating Expenses (Selling & Marketing, R&D, G&A)".
  // Let's make 'Operating Expenses' a rolled up account or just separate accounts.
  // "Standard P&L items, including ... Operating Expenses (Selling & Marketing, R&D, G&A)".
  // This implies these are sub-items.

  // Let's generate sub-accounts for OpEx.
  const sgaLines = createSourceLines(targets.oplex * 0.4, year);
  const rdLines = createSourceLines(targets.oplex * 0.3, year);
  const gaLines = createSourceLines(targets.oplex * 0.3, year); // Total 1.0

  const sgaAccount = buildAccount('Selling & Marketing', 'OpEx', sgaLines);
  const rdAccount = buildAccount('Research & Development', 'OpEx', rdLines);
  const gaAccount = buildAccount('General & Administrative', 'OpEx', gaLines);

  // Total OpEx (Calculated)
  // We need a multi-sum calculator.
  // For simplicity, I'll allow the `oplexAccount` I generated earlier to act as the "Total OpEx" which matches the sum target.
  // But properly, it should be the sum of the 3.
  // Let's manually sum them into the Total OpEx account.

  const sumAccounts = (name: string, cat: any, accounts: FinancialAccount[]): FinancialAccount => {
    const aggregatedValues: Record<PeriodType, PeriodValue[]> = {
      month: [], week: [], quarter: [], half: [], annual: []
    } as any; // Type hack for quick init

    (['month', 'quarter', 'half', 'annual'] as PeriodType[]).forEach(type => {
      aggregatedValues[type] = [];
      // Assume all accounts have same periods
      const periods = accounts[0].aggregatedValues[type].map((p: PeriodValue) => p.period);

      periods.forEach((p: string) => {
        let total = 0;
        accounts.forEach(acc => {
          const val = acc.aggregatedValues[type].find((v: PeriodValue) => v.period === p)?.value || 0;
          total += val;
        });
        aggregatedValues[type].push({
          period: p,
          periodType: type,
          value: Number(total.toFixed(2))
        });
      });
    });

    return {
      id: generateId(),
      name,
      category: cat,
      isCalculated: true,
      sourceLines: [],
      aggregatedValues
    };
  }

  const totalOpExAccount = sumAccounts('Total Operating Expenses', 'OpEx', [sgaAccount, rdAccount, gaAccount]);

  // Recalculate Operating Income with proper Total OpEx
  const realOpIncome = calculateDerived(
    'Operating Income',
    'Operating Income',
    'Gross Profit - Total OpEx',
    (a, b) => a - b,
    grossProfitAccount,
    totalOpExAccount
  );

  // EBITDA -> Operating Income + D&A. 
  // I'll make D&A 5% of Revenue for mock purposes.
  const daLines = createSourceLines(targets.revenue * 0.05, year);
  const daAccount = buildAccount('Depreciation & Amortization', 'Other', daLines);

  const ebitdaAccount = calculateDerived(
    'EBITDA',
    'EBITDA',
    'Operating Income + D&A',
    (a, b) => a + b,
    realOpIncome,
    daAccount
  );

  return {
    id: generateId(),
    companyId,
    fiscalYear: year,
    accounts: [
      revenueAccount,
      cogsAccount,
      grossProfitAccount,
      sgaAccount,
      rdAccount,
      gaAccount,
      totalOpExAccount,
      daAccount,
      realOpIncome,
      ebitdaAccount
    ]
  };
}
