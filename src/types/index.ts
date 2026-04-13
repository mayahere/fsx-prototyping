export interface PdfLocation {
  top: number;    // % from top of image
  left: number;   // % from left of image
  width: number;  // % width of image
  height: number; // % height of image
}

export type AnalysisStatus =
  'draft' |
  'pending_review' |
  'approved' |
  'rejected';

// NEW: OCR and extraction workflow statuses
export type OcrStatus =
  'pending' |
  'processing' |
  'completed' |
  'failed' |
  'review_required';
export type ExtractionStatus = 'pending' | 'extracted' | 'validated' | 'flagged';
export type ValidationStatus = 'pass' | 'fail' | 'warning';

export interface AnalysisContext {
  gaapStandard: 'US GAAP' | 'IFRS' | 'Local GAAP';
  currency: 'USD' | 'EUR' | 'JPY' | 'GBP';
  consolidation: 'Consolidated' | 'Unconsolidated';
  unitScale: 'Thousands' | 'Millions' | 'Billions';
}

// NEW: OCR Document Upload
export interface DocumentUpload {
  id: string;
  fileName: string;
  fileSize: number;
  uploadDate: string;
  statementType: 'Balance Sheet' | 'Income Statement' | 'Cash Flow';
  fiscalPeriod: string;
  ocrStatus: OcrStatus;
  ocrProgress: number; // 0-100
  ocrAccuracy?: number; // 0-100
  extractedFieldCount?: number;
  flaggedFieldCount?: number;
}

// NEW: Extracted Field from OCR
export interface ExtractedField {
  id: string;
  fieldName: string;
  rawValue: string | number;
  confidence: number; // 0-100
  sourceLocation: {
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
  };
  status: ExtractionStatus;
  isFlagged: boolean;
  flagReason?: string;
  manualOverride?: string | number;
  mappedTo?: string; // Intermediate or SMBC account
}

// NEW: Intelligent Mapping Suggestion
export interface MappingLayer {
  raw: string;
  intermediate?: string;
  accountItems: string;
  confidence: number;
  rationale: string; // e.g., "Matched Company X Jun 2025"
  isLearned: boolean; // Applied from learning system
  appliedRuleId?: string;
  notes: string;
  Value23: string;
  Value22: string;
  page?: string | number; // NEW: Page reference for traceability
  editedFields?: string[]; // NEW: Track which fields were manually edited
}

// NEW: Validation Check Result
export interface ValidationCheck {
  id: string;
  name: string;
  description: string;
  status: ValidationStatus;
  message: string;
  affectedCells?: string[]; // Cell references
  canAutoFix: boolean;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  documents: Document[];
  // New fields for dashboard
  revenue: string;
  yoyGrowth: number;
  ebitda: string;
  leverage: string;
  liquidity: number;
  status: 'active' | 'warning' | 'needs_review';
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
  analyst: string;
  mappingHistory?: MappingLayer[]; // Historical mappings for this company
}

export interface Document {
  id: string;
  companyId: string;
  name: string;
  fiscalYear: number;
  fiscalPeriod: 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'Annual';
  uploadDate: string;
  fileUrl?: string;
  ocrStatus?: OcrStatus;
  extractedFields?: ExtractedField[];
  auditFirm?: string; // NEW: Extracted from document
  auditOpinion?: string; // NEW: Extracted from document
}

export interface SpreadingRule {
  id: string;
  name: string;
  description: string;
  sourcePattern: string;
  targetAccount: string;
  category?: string; // NEW: Mapped from CSV table_type
  gaapStandard: 'US GAAP' | 'IFRS' | 'Local GAAP' | 'All';
  confidenceThreshold: number;
  examples: string[];
}

export interface Analysis {
  id: string;
  name: string;
  companyId: string;
  companyName: string;
  documentId: string;
  status: AnalysisStatus;
  lastModified: string;
  context: AnalysisContext;
  author: string;
  validationChecks?: ValidationCheck[]; // NEW: Validation results
  isLocked?: boolean; // NEW: For maker-checker workflow
  lockedBy?: string;
  lockedAt?: string;
}

export interface CellData {
  id: string;
  row: number;
  col: number;
  value: string | number;
  formula?: string;
  type: 'text' | 'number' | 'formula' | 'percentage';
  isAiSuggested?: boolean;
  confidenceScore?: number;
  appliedRuleId?: string;
  originalValue?: string | number;
  comments?: Comment[];
  extractedFieldId?: string; // NEW: Link to OCR extracted field
  hasLearningApplied?: boolean; // NEW: Show learning indicator
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: string;
  resolved: boolean;
  cellReference?: string; // NEW: Link to specific cell
}

export interface ReviewComment {
  id: string;
  user: string;
  role: string; // Checker, Maker
  avatar: string; // Initials or URL
  time: string;
  taggedElement?: {
    label: string;
    type: 'account' | 'cell';
  };
  text: string;
}

export interface AiSuggestion {
  id: string;
  sourceLine: string;
  targetAccount: string;
  confidence: number;
  periodValues: number[];
  notes?: number[];
  pdfLocation?: PdfLocation;
  status: 'pending' | 'accepted' | 'rejected';
  appliedRuleId?: string;
  reasoning?: string;
  mappingLayers?: MappingLayer;
  editedFields?: string[];
}

export interface GridRow {
  id: string;
  label: string;
  cells: Record<string, CellData>;
}

export interface AnalysisResults {
  analysisId: string;
  companyId: string;
  fiscalYear: number;
  metrics: {
    revenue: number;
    revenueGrowth?: number;
    grossProfit: number;
    grossMargin: number;
    ebitda: number;
    ebitdaMargin: number;
    netIncome: number;
    netMargin: number;
    totalAssets: number;
    totalLiabilities: number;
    totalEquity: number;
    debtToEquity?: number;
    currentRatio?: number;
    quickRatio?: number;
  };
  trends: {
    year: number;
    revenue: number;
    grossProfit: number;
    ebitda: number;
    netIncome: number;
  }[];
}

// NEW: Missing exports for mockDataGenerator
export type PeriodType = 'month' | 'quarter' | 'half' | 'annual'; // | 'week' if needed

export interface PeriodValue {
  period: string;
  periodType: PeriodType;
  value: number;
}

export interface FinancialSourceLine {
  id: string;
  description: string;
  values: PeriodValue[];
  notes?: number[]; // To link back to PDF
}

export interface FinancialAccount {
  id: string;
  name: string;
  category: string; // e.g. "Revenue", "COGS", "OpEx"
  isCalculated: boolean;
  formula?: string;
  sourceLines: FinancialSourceLine[];
  aggregatedValues: Record<PeriodType, PeriodValue[]>; // The rollup values
}

export interface FinancialStatement {
  id: string;
  companyId: string;
  fiscalYear: number;
  accounts: FinancialAccount[];
}


export type AnomalySeverity = 'low' | 'medium' | 'high'

export type AnomalyType =
  | 'unusual_change' // Unusual period-over-period change
  | 'trend_break' // Break in historical trend
  | 'inconsistent_ratio' // Inconsistent relationship between metrics

export interface AnomalyTrendPoint {
  year: number
  value: number
  isAnomaly?: boolean
}

export interface Anomaly {
  id: string
  companyId: string
  metric: string
  fiscalYear: number
  severity: AnomalySeverity
  type: AnomalyType
  description: string
  value: number
  expectedValue?: number
  percentChange?: number
  // NEW: Historical trend data for visualization
  trendData: AnomalyTrendPoint[]
  // NEW: Related metric for ratio anomalies
  relatedMetric?: string
  relatedTrendData?: AnomalyTrendPoint[]
  // NEW: Business impact explanation
  businessImpact: string
}
