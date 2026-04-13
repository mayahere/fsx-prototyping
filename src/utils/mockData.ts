import {
  AiSuggestion,
  Company,
  SpreadingRule,
  AnalysisResults,
  Analysis,
  GridRow,
  MappingLayer,
  ReviewComment,
  FinancialStatement,
  ExtractedField,
  ValidationCheck,
  DocumentUpload,
  Anomaly
} from '../types/index.ts';
import { generatePLStatement } from './mockDataGenerator.ts';

// NEW: Mock Financial Statements generated from generator
export const mockFinancialStatements: FinancialStatement[] = [
  generatePLStatement('comp-1', 2023, { revenue: 1650, cogs: 1100, oplex: 250 }),
  generatePLStatement('comp-1', 2022, { revenue: 1400, cogs: 950, oplex: 220 }),
];

// NEW: Mock Anomalies with enhanced data
export const mockAnomalies: Record<string, Anomaly[]> = {
  'comp-1': [
    {
      id: 'anom-1',
      companyId: 'comp-1',
      metric: 'Operating Expenses',
      fiscalYear: 2023,
      severity: 'medium',
      type: 'unusual_change',
      description:
        'Operating expenses increased 15% YoY while revenue grew only 12%',
      value: 250.0,
      expectedValue: 217.0,
      percentChange: 15.0,
      trendData: [
        { year: 2020, value: 180.0 },
        { year: 2021, value: 200.0 },
        { year: 2022, value: 220.0 },
        { year: 2023, value: 250.0, isAnomaly: true },
      ],
      businessImpact:
        'Cost efficiency declining—may pressure margins if trend continues.',
    },
    {
      id: 'anom-2',
      companyId: 'comp-1',
      metric: 'Gross Margin',
      fiscalYear: 2022,
      severity: 'low',
      type: 'trend_break',
      description:
        'Gross margin dropped 3.9pp from prior year, breaking upward trend',
      value: 32.1,
      expectedValue: 37.0,
      percentChange: -10.8,
      trendData: [
        { year: 2020, value: 34.5 },
        { year: 2021, value: 36.0 },
        { year: 2022, value: 32.1, isAnomaly: true },
        { year: 2023, value: 33.3 },
      ],
      businessImpact: 'One-time dip recovered in 2023—monitor for recurrence.',
    },
    {
      id: 'anom-3',
      companyId: 'comp-1',
      metric: 'Revenue Growth',
      fiscalYear: 2024,
      severity: 'high',
      type: 'unusual_change',
      description:
        'Projected 21.5% growth significantly exceeds 4-year CAGR of 14.5%',
      value: 21.5,
      expectedValue: 14.5,
      percentChange: 48.3,
      trendData: [
        { year: 2020, value: 8.9 },
        { year: 2021, value: 13.7 },
        { year: 2022, value: 12.0 },
        { year: 2023, value: 17.8 },
        { year: 2024, value: 21.5, isAnomaly: true },
      ],
      businessImpact:
        'Aggressive projection—validate assumptions or risk missing targets.',
    },
    {
      id: 'anom-4',
      companyId: 'comp-1',
      metric: 'Revenue vs Gross Profit',
      fiscalYear: 2022,
      severity: 'medium',
      type: 'inconsistent_ratio',
      description: 'Revenue grew 12% but gross profit stayed flat (-0.2%)',
      value: 449.7,
      expectedValue: 504.6,
      percentChange: -0.2,
      trendData: [
        { year: 2020, value: 380.0 },
        { year: 2021, value: 450.5 },
        { year: 2022, value: 449.7, isAnomaly: true },
        { year: 2023, value: 550.0 },
      ],
      relatedMetric: 'Revenue',
      relatedTrendData: [
        { year: 2020, value: 1100.0 },
        { year: 2021, value: 1250.5 },
        { year: 2022, value: 1400.2 },
        { year: 2023, value: 1650.0 },
      ],
      businessImpact:
        'Margin compression suggests pricing pressure or cost increases.',
    },
  ],
};

// NEW: Pre-defined spreading rules
export const spreadingRules: SpreadingRule[] = [
  // Profit and Loss
  { id: 'IS001', name: 'Revenue', description: 'Standard mapping for Revenue', sourcePattern: 'revenue|sales|income', targetAccount: 'Revenue', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS002', name: 'Cost of Goods Sold (COGS)', description: 'Standard mapping for Cost of Goods Sold (COGS)', sourcePattern: 'cost of goods sold|cogs|cost of sales', targetAccount: 'Cost of Goods Sold (COGS)', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS003', name: 'Gross Profit', description: 'Standard mapping for Gross Profit', sourcePattern: 'gross profit|gross margin', targetAccount: 'Gross Profit', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS004', name: 'Selling, General & Administrative Expenses (SG&A)', description: 'Standard mapping for SG&A', sourcePattern: 'sg&a|selling general|operating expenses', targetAccount: 'Selling, General & Administrative Expenses (SG&A)', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS005', name: 'Depreciation & Amortization (D&A)', description: 'Standard mapping for D&A', sourcePattern: 'depreciation|amortization|d&a', targetAccount: 'Depreciation & Amortization (D&A)', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS006', name: 'Other Operating Income', description: 'Standard mapping for Other Operating Income', sourcePattern: 'other operating income|other income', targetAccount: 'Other Operating Income', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS007', name: 'Other Operating Expense', description: 'Standard mapping for Other Operating Expense', sourcePattern: 'other operating expense|other expense', targetAccount: 'Other Operating Expense', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS008', name: 'Operating Profit', description: 'Standard mapping for Operating Profit', sourcePattern: 'operating profit|operating income|ebit', targetAccount: 'Operating Profit', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS009', name: 'Interest Expense', description: 'Standard mapping for Interest Expense', sourcePattern: 'interest expense|interest', targetAccount: 'Interest Expense', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS010', name: 'Tax', description: 'Standard mapping for Tax', sourcePattern: 'tax|income tax|taxes', targetAccount: 'Tax', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS011', name: 'Net Profit', description: 'Standard mapping for Net Profit', sourcePattern: 'net profit|net income', targetAccount: 'Net Profit', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS012', name: 'Other P&L', description: 'Standard mapping for Other P&L', sourcePattern: 'other p&l', targetAccount: 'Other P&L', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'IS013', name: 'Operating Expenses', description: 'Standard mapping for Operating Expenses', sourcePattern: 'operating expenses|opex', targetAccount: 'Operating Expenses', category: 'Profit and Loss', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },

  // Balance Sheet
  { id: 'BS001', name: 'Total Current Assets', description: 'Standard mapping for Total Current Assets', sourcePattern: 'total current assets', targetAccount: 'Total Current Assets', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS002', name: 'Cash', description: 'Standard mapping for Cash', sourcePattern: 'cash|cash equivalents', targetAccount: 'Cash', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS003', name: 'Accounts Receivables', description: 'Standard mapping for Accounts Receivables', sourcePattern: 'accounts receivables|receivables', targetAccount: 'Accounts Receivables', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS004', name: 'Inventories', description: 'Standard mapping for Inventories', sourcePattern: 'inventories|inventory', targetAccount: 'Inventories', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS005', name: 'Other Current Assets', description: 'Standard mapping for Other Current Assets', sourcePattern: 'other current assets', targetAccount: 'Other Current Assets', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS006', name: 'Total Non-Current Assets', description: 'Standard mapping for Total Non-Current Assets', sourcePattern: 'total non-current assets', targetAccount: 'Total Non-Current Assets', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS007', name: 'Fixed Assets', description: 'Standard mapping for Fixed Assets', sourcePattern: 'fixed assets|property plant equipment|ppe', targetAccount: 'Fixed Assets', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS008', name: 'Other Non-Current Assets', description: 'Standard mapping for Other Non-Current Assets', sourcePattern: 'other non-current assets', targetAccount: 'Other Non-Current Assets', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS009', name: 'Total Current Liabilities', description: 'Standard mapping for Total Current Liabilities', sourcePattern: 'total current liabilities', targetAccount: 'Total Current Liabilities', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS010', name: 'Accounts Payable', description: 'Standard mapping for Accounts Payable', sourcePattern: 'accounts payable|payables', targetAccount: 'Accounts Payable', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS011', name: 'Short-Term Debt', description: 'Standard mapping for Short-Term Debt', sourcePattern: 'short-term debt|current portion of debt', targetAccount: 'Short-Term Debt', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS012', name: 'Other Current Liabilities', description: 'Standard mapping for Other Current Liabilities', sourcePattern: 'other current liabilities', targetAccount: 'Other Current Liabilities', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS013', name: 'Total Non-Current Liabilities', description: 'Standard mapping for Total Non-Current Liabilities', sourcePattern: 'total non-current liabilities', targetAccount: 'Total Non-Current Liabilities', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS014', name: 'Long-Term Debt', description: 'Standard mapping for Long-Term Debt', sourcePattern: 'long-term debt', targetAccount: 'Long-Term Debt', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS015', name: 'Other Non-Current Liabilities', description: 'Standard mapping for Other Non-Current Liabilities', sourcePattern: 'other non-current liabilities', targetAccount: 'Other Non-Current Liabilities', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS016', name: 'Total Assets', description: 'Standard mapping for Total Assets', sourcePattern: 'total assets', targetAccount: 'Total Assets', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS017', name: 'Total Liabilities', description: 'Standard mapping for Total Liabilities', sourcePattern: 'total liabilities', targetAccount: 'Total Liabilities', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] },
  { id: 'BS018', name: 'Total Equity (Net Worth)', description: 'Standard mapping for Total Equity', sourcePattern: 'total equity|net worth|shareholders equity', targetAccount: 'Total Equity (Net Worth)', category: 'Balance Sheet', gaapStandard: 'All', confidenceThreshold: 80, examples: [] }
];


// NEW: Companies with multiple documents
// Check localStorage for persisted data
const storedCompanies = typeof localStorage !== 'undefined' ? localStorage.getItem('fsx_companies') : null;

const defaultCompanies: Company[] = [
  {
    id: 'comp-1',
    name: 'Acme Corporation',
    industry: 'Technology',
    revenue: '$1,650M',
    yoyGrowth: 17.8,
    ebitda: '$300M',
    leverage: '1.20x',
    liquidity: 1.80,
    status: 'active',
    risk: 'LOW',
    analyst: 'Sarah Olsen',
    documents: [
      {
        id: 'doc-1',
        companyId: 'comp-1',
        name: 'FY 2023 Annual Report',
        fiscalYear: 2023,
        fiscalPeriod: 'Annual',
        uploadDate: '2024-01-15T10:30:00Z',
        auditFirm: 'Deloitte & Touche LLP',
        auditOpinion: 'Unqualified'
      },
      {
        id: 'doc-2',
        companyId: 'comp-1',
        name: 'FY 2022 Annual Report',
        fiscalYear: 2022,
        fiscalPeriod: 'Annual',
        uploadDate: '2023-01-20T14:20:00Z',
        auditFirm: 'Deloitte & Touche LLP',
        auditOpinion: 'Unqualified'
      },
      {
        id: 'doc-3',
        companyId: 'comp-1',
        name: 'FY 2021 Annual Report',
        fiscalYear: 2021,
        fiscalPeriod: 'Annual',
        uploadDate: '2022-01-18T09:15:00Z',
        auditFirm: 'Deloitte & Touche LLP',
        auditOpinion: 'Unqualified'
      },
      {
        id: 'doc-7',
        companyId: 'comp-1',
        name: 'FY 2020 Annual Report',
        fiscalYear: 2020,
        fiscalPeriod: 'Annual',
        uploadDate: '2021-01-22T11:30:00Z',
        auditFirm: 'Deloitte & Touche LLP',
        auditOpinion: 'Unqualified'
      }]

  },
  {
    id: 'comp-2',
    name: 'RetailMax Group',
    industry: 'Retail',
    revenue: '$4,500M',
    yoyGrowth: -12.5,
    ebitda: '$270M',
    leverage: '4.20x',
    liquidity: 0.90,
    status: 'warning',
    risk: 'HIGH',
    analyst: 'Sarah Olsen',
    documents: [
      {
        id: 'doc-4',
        companyId: 'comp-2',
        name: 'FY 2023 Financial Statements',
        fiscalYear: 2023,
        fiscalPeriod: 'Annual',
        uploadDate: '2024-01-14T16:45:00Z',
        auditFirm: 'PwC',
        auditOpinion: 'Unqualified'
      },
      {
        id: 'doc-5',
        companyId: 'comp-2',
        name: 'FY 2022 Financial Statements',
        fiscalYear: 2022,
        fiscalPeriod: 'Annual',
        uploadDate: '2023-02-10T11:30:00Z',
        auditFirm: 'PwC',
        auditOpinion: 'Unqualified'
      }]

  },
  {
    id: 'comp-3',
    name: 'Soylent Corp',
    industry: 'Food & Beverage',
    revenue: '$850M',
    yoyGrowth: 6.3,
    ebitda: '$120M',
    leverage: '1.80x',
    liquidity: 1.50,
    status: 'active',
    risk: 'LOW',
    analyst: 'Mike Associate',
    documents: [
      {
        id: 'doc-6',
        companyId: 'comp-3',
        name: 'Q3 2023 Restatement',
        fiscalYear: 2023,
        fiscalPeriod: 'Q3',
        uploadDate: '2023-12-20T09:15:00Z',
        auditFirm: 'KPMG',
        auditOpinion: 'Qualified'
      }]

  },
  {
    id: 'comp-4',
    name: 'RetailMax Group',
    industry: 'Retail',
    revenue: '$4,500M',
    yoyGrowth: -12.5,
    ebitda: '$270M',
    leverage: '4.8x',
    liquidity: 0.9,
    status: 'needs_review',
    risk: 'HIGH',
    analyst: 'John Davis',
    documents: [],
  },
  {
    id: 'comp-5',
    name: 'TechVentures Ltd',
    industry: 'Technology',
    revenue: '$3,200M',
    yoyGrowth: 42.5,
    ebitda: '$480M',
    leverage: '1.2x',
    liquidity: 2.1,
    status: 'active',
    risk: 'LOW',
    analyst: 'Mike Chen',
    documents: [],
  }
];

export const companies: Company[] = storedCompanies ? JSON.parse(storedCompanies) : defaultCompanies;


export const mockAnalyses: Analysis[] = [
  {
    id: '1',
    name: 'Q4 2023 Financial Spreading',
    companyId: 'comp-1',
    companyName: 'Acme Corp',
    documentId: 'doc-3',
    status: 'draft',
    lastModified: '2024-01-15T10:30:00Z',
    author: 'Sarah Analyst',
    context: {
      gaapStandard: 'US GAAP',
      currency: 'USD',
      consolidation: 'Consolidated',
      unitScale: 'Millions'
    }
  },
  {
    id: '2',
    name: 'FY 2023 Annual Review',
    companyId: 'comp-2',
    companyName: 'Globex Inc',
    documentId: 'doc-4',
    status: 'pending_review',
    lastModified: '2024-01-14T16:45:00Z',
    author: 'Mike Associate',
    context: {
      gaapStandard: 'IFRS',
      currency: 'EUR',
      consolidation: 'Unconsolidated',
      unitScale: 'Thousands'
    }
  },
  {
    id: '3',
    name: 'Q3 2023 Restatement',
    companyId: 'comp-3',
    companyName: 'Soylent Corp',
    documentId: 'doc-6',
    status: 'approved',
    lastModified: '2023-12-20T09:15:00Z',
    author: 'Sarah Analyst',
    context: {
      gaapStandard: 'US GAAP',
      currency: 'USD',
      consolidation: 'Consolidated',
      unitScale: 'Millions'
    }
  },
  {
    id: '4',
    name: 'FY 2023 Annual Spreading',
    companyId: 'comp-1',
    companyName: 'Acme Corp',
    documentId: 'doc-1',
    status: 'approved',
    lastModified: '2024-01-18T14:20:00Z',
    author: 'Sarah Analyst',
    context: {
      gaapStandard: 'US GAAP',
      currency: 'USD',
      consolidation: 'Consolidated',
      unitScale: 'Millions'
    }
  },
  {
    id: '5',
    name: 'FY 2022 Annual Spreading',
    companyId: 'comp-1',
    companyName: 'Acme Corp',
    documentId: 'doc-2',
    status: 'approved',
    lastModified: '2023-01-25T10:15:00Z',
    author: 'Sarah Analyst',
    context: {
      gaapStandard: 'US GAAP',
      currency: 'USD',
      consolidation: 'Consolidated',
      unitScale: 'Millions'
    }
  },
  {
    id: '6',
    name: 'FY 2021 Annual Spreading',
    companyId: 'comp-1',
    companyName: 'Acme Corp',
    documentId: 'doc-3',
    status: 'approved',
    lastModified: '2022-01-20T14:30:00Z',
    author: 'Mike Associate',
    context: {
      gaapStandard: 'US GAAP',
      currency: 'USD',
      consolidation: 'Consolidated',
      unitScale: 'Millions'
    }
  }];


export const mockGridData: GridRow[] = [
  {
    id: 'r1',
    label: 'Revenue',
    cells: {
      '2021': { id: 'c1-1', row: 0, col: 1, value: 1250.5, type: 'number' },
      '2022': { id: 'c1-2', row: 0, col: 2, value: 1400.2, type: 'number' },
      '2023': {
        id: 'c1-3',
        row: 0,
        col: 3,
        value: 1650.0,
        type: 'number',
        isAiSuggested: true,
        confidenceScore: 92,
        appliedRuleId: 'rule-1'
      }
    }
  },
  {
    id: 'r2',
    label: 'Cost of Goods Sold',
    cells: {
      '2021': { id: 'c2-1', row: 1, col: 1, value: 800.0, type: 'number' },
      '2022': { id: 'c2-2', row: 1, col: 2, value: 950.5, type: 'number' },
      '2023': {
        id: 'c2-3',
        row: 1,
        col: 3,
        value: 1100.0,
        type: 'number',
        isAiSuggested: true,
        confidenceScore: 88,
        appliedRuleId: 'rule-2'
      }
    }
  },
  {
    id: 'r3',
    label: 'Gross Profit',
    cells: {
      '2021': {
        id: 'c3-1',
        row: 2,
        col: 1,
        value: 450.5,
        type: 'formula',
        formula: '=B1-B2'
      },
      '2022': {
        id: 'c3-2',
        row: 2,
        col: 2,
        value: 449.7,
        type: 'formula',
        formula: '=C1-C2'
      },
      '2023': {
        id: 'c3-3',
        row: 2,
        col: 3,
        value: 550.0,
        type: 'formula',
        formula: '=D1-D2'
      }
    }
  },
  {
    id: 'r4',
    label: 'Operating Expenses',
    cells: {
      '2021': { id: 'c4-1', row: 3, col: 1, value: 200.0, type: 'number' },
      '2022': { id: 'c4-2', row: 3, col: 2, value: 220.0, type: 'number' },
      '2023': {
        id: 'c4-3',
        row: 3,
        col: 3,
        value: 250.0,
        type: 'number',
        isAiSuggested: true,
        confidenceScore: 75,
        appliedRuleId: 'rule-3'
      }
    }
  },
  {
    id: 'r5',
    label: 'EBITDA',
    cells: {
      '2021': {
        id: 'c5-1',
        row: 4,
        col: 1,
        value: 250.5,
        type: 'formula',
        formula: '=B3-B4'
      },
      '2022': {
        id: 'c5-2',
        row: 4,
        col: 2,
        value: 229.7,
        type: 'formula',
        formula: '=C3-C4'
      },
      '2023': {
        id: 'c5-3',
        row: 4,
        col: 3,
        value: 300.0,
        type: 'formula',
        formula: '=D3-D4'
      }
    }
  }];


// NEW: Mock Suggestions Data
export const mockSuggestions: AiSuggestion[] = [
  {
    id: 's1',
    sourceLine: 'Restricted Cash',
    targetAccount: 'Total Current Assets',
    confidence: 95,
    periodValues: [12.5, 12.5, 12.5, 12.5],
    notes: [12, 14],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Matched "Cash" pattern',
    pdfLocation: { top: 18.8, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's1-b',
    sourceLine: 'Short term investments',
    targetAccount: 'Total Current Assets',
    confidence: 89,
    periodValues: [30, 30, 30, 30],
    notes: [12],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Matched "Investments" keyword in source line.',
    pdfLocation: { top: 22.5, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's2',
    sourceLine: 'Land and Buildings',
    targetAccount: 'Total Non-Current Assets',
    confidence: 88,
    periodValues: [150, 150, 150, 150],
    notes: [18, 19],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Matched "Property" pattern',
    pdfLocation: { top: 39.8, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's2-b',
    sourceLine: 'Patents',
    targetAccount: 'Total Non-Current Assets',
    confidence: 82,
    periodValues: [25, 25, 25, 25],
    notes: [19],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Standard mapping for Intangibles.',
    pdfLocation: { top: 43.5, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's3',
    sourceLine: 'Security Deposits',
    targetAccount: 'Total Non-Current Assets',
    confidence: 75,
    periodValues: [6.25, 6.25, 6.25, 6.25],
    notes: [25],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Matched "Deposits" pattern',
    pdfLocation: { top: 47.2, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's4',
    sourceLine: 'Office Supplies Inventory',
    targetAccount: 'Total Current Assets',
    confidence: 65,
    periodValues: [3.75, 3.75, 3.75, 3.75],
    notes: [27],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Matched "Inventory" pattern',
    pdfLocation: { top: 26.2, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's5',
    sourceLine: 'Construction in Progress',
    targetAccount: 'Total Non-Current Assets',
    confidence: 92,
    periodValues: [80, 80, 80, 80],
    notes: [28, 29],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'CIP is a non-current asset.',
    pdfLocation: { top: 50.9, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's8',
    sourceLine: 'Deferred Revenue',
    targetAccount: 'Total Liabilities',
    confidence: 85,
    periodValues: [57.5, 57.5, 57.5, 57.5],
    notes: [32],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Standard liability mapping.',
    pdfLocation: { top: 72.1, left: 3, width: 94, height: 2.8 }
  },
  {
    id: 's9',
    sourceLine: 'Additional Paid-In Capital',
    targetAccount: 'Total Equity',
    confidence: 90,
    periodValues: [250, 250, 250, 250],
    notes: [35],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Equity component match.',
    pdfLocation: { top: 86.8, left: 3, width: 94, height: 2.8 }
  }
];

export const mockReRunSuggestions: AiSuggestion[] = [
  {
    id: 's6',
    sourceLine: 'Late Fees',
    targetAccount: 'Operating Expenses', // NOTE: Keeping OpEx here as example of "bad" mapping or one that user might reject/edit
    confidence: 60,
    periodValues: [2, 2, 4, 4.5],
    notes: [42],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Keyword "Fees" -> OpEx'
  },
  {
    id: 's7',
    sourceLine: 'Interest Income',
    targetAccount: 'Total Non-Current Assets', // Remapped to fit current structure
    confidence: 85,
    periodValues: [5, 5, 5, 5],
    notes: [45],
    status: 'pending',
    appliedRuleId: 'Auto',
    reasoning: 'Interest is non-operating.'
  }
];



// NEW: Consolidated analysis results by company (multiple periods)
export const consolidatedResults: Record<string, AnalysisResults[]> = {
  'comp-1': [
    {
      analysisId: '6',
      companyId: 'comp-1',
      fiscalYear: 2020,
      metrics: {
        revenue: 1100.0,
        revenueGrowth: 8.9,
        grossProfit: 380.0,
        grossMargin: 34.5,
        ebitda: 210.0,
        ebitdaMargin: 19.1,
        netIncome: 125.0,
        netMargin: 11.4,
        totalAssets: 2100.0,
        totalLiabilities: 1050.0,
        totalEquity: 1050.0,
        debtToEquity: 1.0,
        currentRatio: 1.6,
        quickRatio: 1.0
      },
      trends: []
    },
    {
      analysisId: '6',
      companyId: 'comp-1',
      fiscalYear: 2021,
      metrics: {
        revenue: 1250.5,
        revenueGrowth: 13.7,
        grossProfit: 450.5,
        grossMargin: 36.0,
        ebitda: 250.5,
        ebitdaMargin: 20.0,
        netIncome: 150.0,
        netMargin: 12.0,
        totalAssets: 2300.0,
        totalLiabilities: 1100.0,
        totalEquity: 1200.0,
        debtToEquity: 0.92,
        currentRatio: 1.7,
        quickRatio: 1.1
      },
      trends: []
    },
    {
      analysisId: '5',
      companyId: 'comp-1',
      fiscalYear: 2022,
      metrics: {
        revenue: 1400.2,
        revenueGrowth: 12.0,
        grossProfit: 449.7,
        grossMargin: 32.1,
        ebitda: 229.7,
        ebitdaMargin: 16.4,
        netIncome: 140.0,
        netMargin: 10.0,
        totalAssets: 2400.0,
        totalLiabilities: 1150.0,
        totalEquity: 1250.0,
        debtToEquity: 0.92,
        currentRatio: 1.75,
        quickRatio: 1.15
      },
      trends: []
    },
    {
      analysisId: '4',
      companyId: 'comp-1',
      fiscalYear: 2023,
      metrics: {
        revenue: 1650.0,
        revenueGrowth: 17.8,
        grossProfit: 550.0,
        grossMargin: 33.3,
        ebitda: 300.0,
        ebitdaMargin: 18.2,
        netIncome: 180.0,
        netMargin: 10.9,
        totalAssets: 2500.0,
        totalLiabilities: 1200.0,
        totalEquity: 1300.0,
        debtToEquity: 0.92,
        currentRatio: 1.8,
        quickRatio: 1.2
      },
      trends: []
    }],

  'comp-3': [
    {
      analysisId: '3',
      companyId: 'comp-3',
      fiscalYear: 2021,
      metrics: {
        revenue: 750.0,
        revenueGrowth: 5.6,
        grossProfit: 240.0,
        grossMargin: 32.0,
        ebitda: 100.0,
        ebitdaMargin: 13.3,
        netIncome: 50.0,
        netMargin: 6.7,
        totalAssets: 1100.0,
        totalLiabilities: 550.0,
        totalEquity: 550.0,
        debtToEquity: 1.0,
        currentRatio: 1.4,
        quickRatio: 0.85
      },
      trends: []
    },
    {
      analysisId: '3',
      companyId: 'comp-3',
      fiscalYear: 2022,
      metrics: {
        revenue: 800.0,
        revenueGrowth: 6.7,
        grossProfit: 260.0,
        grossMargin: 32.5,
        ebitda: 110.0,
        ebitdaMargin: 13.8,
        netIncome: 58.0,
        netMargin: 7.3,
        totalAssets: 1150.0,
        totalLiabilities: 575.0,
        totalEquity: 575.0,
        debtToEquity: 1.0,
        currentRatio: 1.45,
        quickRatio: 0.88
      },
      trends: []
    },
    {
      analysisId: '3',
      companyId: 'comp-3',
      fiscalYear: 2023,
      metrics: {
        revenue: 850.0,
        revenueGrowth: 6.3,
        grossProfit: 280.0,
        grossMargin: 32.9,
        ebitda: 120.0,
        ebitdaMargin: 14.1,
        netIncome: 65.0,
        netMargin: 7.6,
        totalAssets: 1200.0,
        totalLiabilities: 600.0,
        totalEquity: 600.0,
        debtToEquity: 1.0,
        currentRatio: 1.5,
        quickRatio: 0.9
      },
      trends: []
    }]

};

// Keep original for backward compatibility
export const analysisResults: AnalysisResults[] = [
  ...consolidatedResults['comp-1'],
  ...consolidatedResults['comp-3']];


export const mockMappings: MappingLayer[] = [
  {
    raw: "Software Licenses",
    intermediate: "IT Expenses",
    accountItems: "Operating Expenses (OpEx)", // value for 'smbc' in original mock
    confidence: 92,
    rationale: "High confidence match based on 'Licenses' keyword",
    isLearned: true,
    appliedRuleId: "Auto-Map-01",
    notes: "Automated match",
    Value23: "450",
    Value22: "420",
    page: 12
  },
  {
    raw: "Consulting Fees - Legal",
    intermediate: "Professional Services",
    accountItems: "SG&A",
    confidence: 85,
    rationale: "Pattern match: Legal -> Professional Services",
    isLearned: false,
    appliedRuleId: "Standard-Map-05",
    notes: "Review required",
    Value23: "1,200",
    Value22: "1,100",
    page: 45
  },
  {
    raw: "Marketing Campaigns Q4",
    intermediate: "Advertising",
    accountItems: "Sales & Marketing",
    confidence: 78,
    rationale: "Keyword match 'Marketing'",
    isLearned: false,
    appliedRuleId: "Auto-Map-02",
    notes: "Q4 specific",
    Value23: "3,500",
    Value22: "3,200",
    page: 8
  },
  {
    raw: 'Direct Costs of Production',
    intermediate: 'Cost of Sales',
    accountItems: 'Cost of Goods Sold',
    confidence: 88,
    rationale: 'Industry template: Manufacturing COGS mapping',
    isLearned: false,
    appliedRuleId: 'Cost of Sales',
    Value23: '1,100',
    Value22: '1,100',
    notes: "1, 2",
    page: 18
  },
  {
    raw: 'Net Sales - Domestic',
    intermediate: 'Revenue - Domestic Sales',
    accountItems: 'Revenue',
    confidence: 95,
    rationale: 'Pattern match: "Net Sales" → Revenue category',
    isLearned: false,
    appliedRuleId: 'Revenue Recognition',
    Value23: '1,650',
    Value22: '1,650',
    notes: "15",
    page: 12
  },
  {
    raw: 'Admin & General',
    intermediate: 'General Expenses',
    accountItems: 'Operating Expenses',
    confidence: 88,
    rationale: 'Pattern match: "Admin" → Operating Expenses',
    isLearned: false,
    appliedRuleId: 'Operating Expenses',
    Value23: '250',
    Value22: '250',
    notes: "25",
    page: 25
  }
];

export const mockReviewComments: ReviewComment[] = [
  {
    id: 'c1',
    user: 'John Doe',
    role: 'Checker',
    avatar: 'JD',
    time: '2h ago',
    taggedElement: { label: 'Cost of Goods Sold - 1', type: 'account' },
    text: 'Please verify this against the restated Q3 report. Seems high.'
  },
  {
    id: 'c2',
    user: 'John Doe',
    role: 'Checker',
    avatar: 'JD',
    time: '1d ago',
    taggedElement: { label: 'EBITDA', type: 'account' },
    text: 'Formula check passed. Good job.'
  }
];

export const mockExtractedFields: ExtractedField[] = [
  {
    id: 'field-1',
    fieldName: 'Total Assets',
    rawValue: 2500000,
    confidence: 95,
    sourceLocation: {
      page: 1,
      x: 100,
      y: 200,
      width: 150,
      height: 20
    },
    status: 'validated',
    isFlagged: false
  },
  {
    id: 'field-2',
    fieldName: 'Total Liabilities',
    rawValue: 1200000,
    confidence: 93,
    sourceLocation: {
      page: 1,
      x: 100,
      y: 250,
      width: 150,
      height: 20
    },
    status: 'validated',
    isFlagged: false
  },
  {
    id: 'field-3',
    fieldName: 'Revenue',
    rawValue: 'l,650,000',
    confidence: 68,
    sourceLocation: {
      page: 2,
      x: 100,
      y: 150,
      width: 150,
      height: 20
    },
    status: 'flagged',
    isFlagged: true,
    flagReason:
      'Low confidence - possible OCR error (letter "l" instead of "1")'
  },
  {
    id: 'field-4',
    fieldName: 'Net Income',
    rawValue: 180000,
    confidence: 91,
    sourceLocation: {
      page: 2,
      x: 100,
      y: 400,
      width: 150,
      height: 20
    },
    status: 'validated',
    isFlagged: false
  }
];

export const mockValidationChecks: ValidationCheck[] = [
  {
    id: 'check-1',
    name: 'Balance Sheet Equation',
    description: 'Total Assets = Total Liabilities + Net Worth',
    status: 'pass',
    message: 'Balance sheet balances correctly: $2,500M = $1,200M + $1,300M',
    canAutoFix: false
  },
  {
    id: 'check-2',
    name: 'Line Item Consistency',
    description: 'Check line item count across periods',
    status: 'pass',
    message: 'All periods have consistent 45 line items',
    canAutoFix: false
  },
  {
    id: 'check-3',
    name: 'Formula Verification',
    description: 'Verify calculated fields match formulas',
    status: 'warning',
    message: 'Gross Profit calculation differs by $0.2M (rounding)',
    affectedCells: ['C3-3'],
    canAutoFix: true
  },
  {
    id: 'check-4',
    name: 'Audit Firm Extraction',
    description: 'Extract audit firm and opinion from document',
    status: 'pass',
    message: 'Audit Firm: Deloitte & Touche LLP • Opinion: Unqualified',
    canAutoFix: false
  },
  {
    id: 'check-5',
    name: 'Period Completeness',
    description: 'Verify all required periods are present',
    status: 'fail',
    message: 'Missing Q2 2023 data',
    affectedCells: [],
    canAutoFix: false
  }
];

export const mockUploads: DocumentUpload[] = [
  {
    id: 'upload-1',
    fileName: 'FY_2023_Financials.pdf',
    fileSize: 4500000,
    uploadDate: '2023-01-15T10:00:00Z',
    statementType: 'Balance Sheet',
    fiscalPeriod: '2023',
    ocrStatus: 'completed',
    ocrProgress: 100,
    ocrAccuracy: 98.5,
    extractedFieldCount: 52,
    flaggedFieldCount: 0
  },
  {
    id: 'upload-2',
    fileName: 'FY_2022_Financials.pdf',
    fileSize: 4200000,
    uploadDate: '2023-01-15T10:05:00Z',
    statementType: 'Balance Sheet',
    fiscalPeriod: '2022',
    ocrStatus: 'completed',
    ocrProgress: 100,
    ocrAccuracy: 99.1,
    extractedFieldCount: 48,
    flaggedFieldCount: 0
  }
];

// NEW: Full P&L Spreading Mock Data
// NEW: Mock Spreading Data (Balance Sheet)
// NEW: Mock Spreading Data (Balance Sheet)
export const mockSpreadingData = [
  {
    id: 'ITEM-006',
    account: 'Total Assets',
    periodValues: [1250, 1267, 1243, 1281],
    isExpanded: true,
    subRows: [
      {
        id: 'ITEM-001',
        account: 'Total Current Assets',
        periodValues: [525, 553, 540, 589],
        isExpanded: true,
        sourceLines: [
          {
            id: 'ITEM-002',
            description: 'Cash and Cash Equivalents',
            periodValues: [120, 135, 90, 150],
            match: 98,
            notes: [12],
            pdfLocation: { top: 20.5, left: 3, width: 94, height: 2.8 }
          },
          {
            id: 'ITEM-003',
            description: 'Accounts Receivable',
            periodValues: [200, 215, 230, 225],
            match: 95,
            notes: [14],
            pdfLocation: { top: 24.2, left: 3, width: 94, height: 2.8 }
          },
          {
            id: 'ITEM-004',
            description: 'Inventory',
            periodValues: [180, 175, 190, 185],
            match: 95,
            notes: [14],
            pdfLocation: { top: 27.9, left: 3, width: 94, height: 2.8 }
          },
          {
            id: 'ITEM-005',
            description: 'Prepaid Expenses',
            periodValues: [25, 28, 30, 29],
            match: 95,
            notes: [14],
            pdfLocation: { top: 31.6, left: 3, width: 94, height: 2.8 }
          }
        ]
      },
      {
        id: 'ITEM-010', // New ID
        account: 'Total Non-Current Assets',
        periodValues: [725, 714, 703, 692], // Calculated diff for demo
        isExpanded: true,
        sourceLines: [
          {
            id: 'ITEM-007',
            description: 'Property, Plant & Equipment (Net)',
            periodValues: [500, 490, 480, 470],
            match: 98,
            notes: [12],
            pdfLocation: { top: 41.5, left: 3, width: 94, height: 2.8 }
          },
          {
            id: 'ITEM-008',
            description: 'Intangible Assets',
            periodValues: [150, 148, 145, 142],
            match: 95,
            notes: [14],
            pdfLocation: { top: 45.2, left: 3, width: 94, height: 2.8 }
          },
          {
            id: 'ITEM-009',
            description: 'Other Non-Current Assets',
            periodValues: [75, 76, 78, 80],
            match: 95,
            notes: [14],
            pdfLocation: { top: 48.9, left: 3, width: 94, height: 2.8 }
          }
        ]
      }
    ]
  },
  {
    id: 'ITEM-LE001',
    account: 'Total Liabilities & Equity',
    periodValues: [1250, 1267, 1243, 1281], // 855+395, 873+394, 903+340, 883+398
    isExpanded: true,
    subRows: [
      {
        id: 'ITEM-L001',
        account: 'Total Liabilities',
        periodValues: [855, 873, 903, 883],
        isExpanded: true,
        subRows: [
          {
            id: 'ITEM-L010',
            account: 'Total Current Liabilities',
            periodValues: [320, 327, 360, 353],
            isExpanded: true,
            sourceLines: [
              {
                id: 'ITEM-L002',
                description: 'Accounts Payable',
                periodValues: [160, 170, 165, 180],
                match: 99,
                notes: [16],
                pdfLocation: { top: 61.0, left: 3, width: 94, height: 2.8 }
              },
              {
                id: 'ITEM-L005',
                description: 'Short-Term Debt',
                periodValues: [90, 85, 120, 95],
                match: 95,
                notes: [17],
                pdfLocation: { top: 64.7, left: 3, width: 94, height: 2.8 }
              },
              {
                id: 'ITEM-L003',
                description: 'Accrued Expenses',
                periodValues: [70, 72, 75, 78],
                match: 96,
                notes: [18],
                pdfLocation: { top: 68.4, left: 3, width: 94, height: 2.8 }
              }
            ]
          },
          // Non-current liabilities direct children or wrapped? Image shows them alongside 'Total Current Liabilities'
          // But 'Total Liabilities' sums them. So they are siblings of 'Total Current Liabilities'.
          {
            id: 'ITEM-L004',
            account: 'Long-Term Debt', // Using account instead of sourceLines wrapper for simplicity if strictly spreading structure
            // Or better, make them source lines of 'Total Liabilities' directly? 
            // The SpreadingTable supports mixing sourceLines and subRows?
            // Usually it's one or the other per row. I'll make them 'Source Lines' of Total Liabilities if possible, 
            // BUT 'Total Current Liabilities' is a subRow. 
            // So I should make 'Long-Term Debt' and 'Deferred Tax' as subRows (accounts) as well, 
            // or wrap them in 'Total Non-Current Liabilities' to keep it clean. 
            // The image doesn't show 'Non-Current' header, but logic dictates.
            // I will make them separate subRows for structure.
            periodValues: [450, 460, 455, 440],
            sourceLines: [{
              id: 'src-ltd', description: 'Long-Term Debt', periodValues: [450, 460, 455, 440], match: 100,
              pdfLocation: { top: 76.5, left: 3, width: 94, height: 2.8 }
            }]
          },
          {
            id: 'ITEM-L006',
            account: 'Deferred Tax Liabilities',
            periodValues: [85, 86, 88, 90],
            sourceLines: [{
              id: 'src-dtl', description: 'Deferred Tax Liabilities', periodValues: [85, 86, 88, 90], match: 98,
              pdfLocation: { top: 80.2, left: 3, width: 94, height: 2.8 }
            }]
          }
        ]
      },
      {
        id: 'ITEM-E001',
        account: 'Total Equity',
        periodValues: [395, 394, 340, 398],
        isExpanded: true,
        sourceLines: [
          {
            id: 'ITEM-E002',
            description: 'Common Stock',
            periodValues: [300, 300, 300, 300],
            match: 100,
            notes: [20],
            pdfLocation: { top: 88.5, left: 3, width: 94, height: 2.8 }
          },
          {
            id: 'ITEM-E003',
            description: 'Retained Earnings',
            periodValues: [95, 94, 70, 120],
            match: 98,
            notes: [21],
            pdfLocation: { top: 92.2, left: 3, width: 94, height: 2.8 }
          },
          {
            id: 'ITEM-E004',
            description: 'Accumulated OCI',
            periodValues: [0, 0, -30, -22],
            match: 90,
            notes: [22],
            pdfLocation: { top: 95.9, left: 3, width: 94, height: 2.8 }
          }
        ]
      }
    ]
  }
];
