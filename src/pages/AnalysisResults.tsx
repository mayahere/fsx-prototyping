import { useState } from 'react';
import { Layout } from '../components/Layout';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Download,
  Share2,
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText,
  Upload,
  Building2 } from
'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart } from
'recharts';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { companies, consolidatedResults, mockAnomalies } from '../utils/mockData';
import { AnomalyList } from '../components/AnomalyList';
export function AnalysisResults() {
  const { companyId } = useParams();
  const navigate = useNavigate();
  const company = companies.find((c) => c.id === companyId);
  const results = consolidatedResults[companyId || ''] || [];
  const [selectedPeriods, setSelectedPeriods] = useState<number[]>(
    results.map((r) => r.fiscalYear)
  );
  if (!company || results.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            No Results Available
          </h2>
          <p className="text-slate-500 mb-4">
            This company doesn't have approved analyses yet.
          </p>
          <div className="flex flex-col gap-3 items-center">
            <Button onClick={() => navigate('/upload')} className="w-full max-w-xs">
              <Upload className="mr-2 h-4 w-4" />
              Upload Document
            </Button>
            <Button variant="outline" onClick={() => navigate('/')} className="w-full max-w-xs">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>);
  }

  // --- Projection Logic ---
  // Helper Helper to calculate growth rate
  const calculateGrowthRate = (current: number, previous: number) => {
    if (!previous || previous === 0) return 0.05; // Default 5% if no prev data
    return (current - previous) / previous;
  };

  // Generate projections for next 2 years
  const generateProjections = (baseResults: typeof results) => {
    // Need at least 2 years to calculate trend, else use default growth
    const sorted = [...baseResults].sort((a, b) => a.fiscalYear - b.fiscalYear);
    const last = sorted[sorted.length - 1];
    const prev = sorted.length > 1 ? sorted[sorted.length - 2] : null;

    // Calculate growth rates based on last year vs year before (or default)
    // const revGrowth = prev ? calculateGrowthRate(last.metrics.revenue, prev.metrics.revenue) : 0.10; // Default 10%
    // const cogsGrowth = prev ? calculateGrowthRate(last.metrics.grossProfit, prev.metrics.grossProfit) : 0.08; // Using GP proxy or similar
    // Actually we should project COGS based on stable margin or historical trend
    // Let's use simple growth rate smoothing: (Last - Prev)/Prev
    // For specific items:
    const revenueGrowthRate = prev ? calculateGrowthRate(last.metrics.revenue, prev.metrics.revenue) : 0.12; 
    
    // Project next 2 years
    const projections = [];
    let currentBase = last;

    for (let i = 1; i <= 2; i++) {
        const nextYear = currentBase.fiscalYear + 1;
        // Conservative projection: assume growth slows slightly each year (90% of prev rate)
        const adjustedGrowth = revenueGrowthRate * (Math.pow(0.9, i)); 
        
        const nextRevenue = currentBase.metrics.revenue * (1 + adjustedGrowth);
        // Assume margins stick roughly to last year or slightly improve
        const targetGrossMargin = currentBase.metrics.grossMargin; // Keep same GM%
        const nextGrossProfit = nextRevenue * (targetGrossMargin / 100);
        
        const targetEbitdaMargin = currentBase.metrics.ebitdaMargin; // Keep same
        const nextEbitda = nextRevenue * (targetEbitdaMargin / 100);
        
        const targetNetMargin = currentBase.metrics.netMargin;
        const nextNetIncome = nextRevenue * (targetNetMargin / 100);

        projections.push(
          {
            analysisId: `proj-${nextYear}`,
            companyId: currentBase.companyId,
            fiscalYear: nextYear,
            isProjected: true, // Marker property
            metrics: {
                revenue: nextRevenue,
                revenueGrowth: adjustedGrowth * 100,
                grossProfit: nextGrossProfit,
                grossMargin: targetGrossMargin,
                ebitda: nextEbitda,
                ebitdaMargin: targetEbitdaMargin,
                netIncome: nextNetIncome,
                netMargin: targetNetMargin,
                totalAssets: 0, // Not projecting BS yet
                totalLiabilities: 0,
                totalEquity: 0
            },
            trends: []
        } as any); // Casting as any to bypass strict type check for now or extend interface
        
        // Update base for next iteration
        currentBase = { ...currentBase, fiscalYear: nextYear, metrics: { ...currentBase.metrics, revenue: nextRevenue } };
    }
    return projections;
  };

  const projections = generateProjections(results);

  // Sort results by year (most recent first for display, oldest first for charts)
  const sortedResults = [...results].sort((a, b) => a.fiscalYear - b.fiscalYear);
  const latestResult = sortedResults[sortedResults.length - 1];
  
  // Combine for table display
  // We want to show selected Actuals + All Projections
  // Filter results based on selected periods (Actuals only for filtering usually, but let's see UX)
  // UX: "Select Periods to Compare" usually applies to actuals. Projections are appended.
  const filteredActuals = sortedResults.filter((r) => selectedPeriods.includes(r.fiscalYear));
  const combinedForTable = [...filteredActuals, ...projections];

  // Prepare multi-period trend data
  const trendData = filteredActuals.map((r) => ({
    year: r.fiscalYear,
    revenue: r.metrics.revenue,
    grossProfit: r.metrics.grossProfit,
    ebitda: r.metrics.ebitda,
    netIncome: r.metrics.netIncome
  }));
  // Prepare margin comparison data (latest year)
  const marginData = [
  {
    name: 'Gross Margin',
    value: latestResult.metrics.grossMargin
  },
  {
    name: 'EBITDA Margin',
    value: latestResult.metrics.ebitdaMargin
  },
  {
    name: 'Net Margin',
    value: latestResult.metrics.netMargin
  }];

  // Prepare multi-period comparison table data
  const comparisonMetrics = [
  {
    label: 'Revenue',
    key: 'revenue',
    format: 'currency'
  },
  {
    label: 'Gross Profit',
    key: 'grossProfit',
    format: 'currency'
  },
  {
    label: 'EBITDA',
    key: 'ebitda',
    format: 'currency'
  },
  {
    label: 'Net Income',
    key: 'netIncome',
    format: 'currency'
  },
  {
    label: 'Gross Margin',
    key: 'grossMargin',
    format: 'percentage'
  },
  {
    label: 'EBITDA Margin',
    key: 'ebitdaMargin',
    format: 'percentage'
  },
  {
    label: 'Net Margin',
    key: 'netMargin',
    format: 'percentage'
  }];

  const formatValue = (value: number, format: string) => {
    if (format === 'currency') return `$${value.toLocaleString()}M`;
    if (format === 'percentage') return `${value.toFixed(1)}%`;
    return value.toLocaleString();
  };
  const getYoYChange = (current: number, previous: number) => {
    if (!previous) return null;
    return (current - previous) / previous * 100;
  };
  const togglePeriod = (year: number) => {
    setSelectedPeriods((prev) =>
    prev.includes(year) ?
    prev.filter((y) => y !== year) :
    [...prev, year].sort()
    );
  };
  // Get document info for each period
  const getDocumentInfo = (year: number) => {
    const doc = company.documents.find((d) => d.fiscalYear === year);
    return doc;
  };

  return (
    <Layout>
      <div className="bg-slate-50 min-h-screen">
      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto px-8 py-8 space-y-6">
        {/* Company Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
            <div>
                <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-2xl font-bold text-slate-900">{company.name}</h1>
                    <Badge variant="neutral" className="bg-slate-100 text-slate-600 hover:bg-slate-200">
                        {company.industry}
                    </Badge>
                </div>
                <p className="text-sm text-slate-500">
                    Consolidated Analysis ({results.length} periods)
                </p>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export Report
              </Button>
              <Button variant="primary" size="sm">
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
        </div>

        {/* Period Selector Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-slate-500" />
                <CardTitle>Select Periods to Compare</CardTitle>
            </div>
            <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/upload')}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Documents
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="border-t border-slate-200">
                <Table>
                    <TableHeader className="bg-slate-50">
                        <TableRow>
                            <TableHead className="w-[50px]">
                                <input
                                    type="checkbox"
                                    className="rounded border-slate-300"
                                    checked={selectedPeriods.length === results.length}
                                    onChange={() => {
                                        if (selectedPeriods.length === results.length) {
                                            setSelectedPeriods([]);
                                        } else {
                                            setSelectedPeriods(results.map(r => r.fiscalYear));
                                        }
                                    }}
                                />
                            </TableHead>
                            <TableHead>Document</TableHead>
                            <TableHead>Period</TableHead>
                            <TableHead>Auditor</TableHead>
                            <TableHead>Opinion</TableHead>
                            <TableHead>Upload Date</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedResults.map((result) => {
                            const doc = getDocumentInfo(result.fiscalYear);
                            const isSelected = selectedPeriods.includes(result.fiscalYear);
                            return (
                                <TableRow key={result.fiscalYear} className={isSelected ? 'bg-blue-50/30' : ''}>
                                    <TableCell>
                                        <input
                                            type="checkbox"
                                            className="rounded border-slate-300"
                                            checked={isSelected}
                                            onChange={() => togglePeriod(result.fiscalYear)}
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium text-slate-900">
                                        <button
                                            onClick={() => navigate(`/spread/${result.analysisId}`)}
                                            className="text-blue-600 hover:text-blue-800 hover:underline text-left">
                                            FY {result.fiscalYear} Annual Report
                                        </button>
                                    </TableCell>
                                    <TableCell>FY {result.fiscalYear}</TableCell>
                                    <TableCell>{doc?.auditFirm || 'N/A'}</TableCell>
                                    <TableCell>
                                        {doc?.auditOpinion ? (
                                            <Badge variant={doc.auditOpinion === 'Unqualified' ? 'success' : 'warning'}>
                                                {doc.auditOpinion}
                                            </Badge>
                                        ) : '-'}
                                    </TableCell>
                                    <TableCell>{doc ? new Date(doc.uploadDate).toLocaleDateString() : '-'}</TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant="success">Approved</Badge>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
          </CardContent>
        </Card>

        {/* Charts Row 1: Revenue & Profitability Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
                Revenue & Profitability Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient
                      id="colorRevenue"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1">

                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient
                      id="colorEbitda"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1">

                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="year" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }} />

                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#2563eb"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)" />

                  <Area
                    type="monotone"
                    dataKey="ebitda"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorEbitda)" />

                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                Margin Analysis (FY {latestResult.fiscalYear})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={marginData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                    formatter={(value: number) => `${value.toFixed(1)}%`} />

                  <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Multi-Period Comparison Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Building2 className="h-5 w-5 mr-2 text-blue-600" />
                Financial Performance Comparison
              </div>
              <div className="flex items-center gap-2">
                 <Badge variant="neutral" className="bg-slate-100 text-slate-600">Actual</Badge>
                 <Badge variant="warning" className="bg-amber-100 text-amber-700 hover:bg-amber-200">Projected</Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left p-4 text-sm font-semibold text-slate-700">
                      Metric
                    </th>
                    {combinedForTable.map((result: any) =>
                    <th
                      key={result.fiscalYear}
                      className={`text-right p-4 text-sm font-semibold ${result.isProjected ? 'text-amber-700 bg-amber-100' : 'text-slate-700'}`}>
                        FY {result.fiscalYear}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {comparisonMetrics.map((metric) =>
                  <tr
                    key={metric.key}
                    className="hover:bg-slate-50 transition-colors">

                      <td className="p-4 text-sm font-medium text-slate-900">
                        {metric.label}
                      </td>
                      {combinedForTable.map((result: any, idx) => {
                      const value = result.metrics[
                      metric.key as keyof typeof result.metrics] as
                      number;
                      // Logic for previous value:
                      // If idx > 0, compare with same list's prev item to keep logical continuity in table
                      const prevValue =
                      idx > 0 ?
                      combinedForTable[idx - 1].metrics[
                      metric.key as keyof typeof result.metrics] as
                      number :
                      null;
                      const change = prevValue ?
                      getYoYChange(value, prevValue) :
                      null;
                      
                      const isProjected = result.isProjected;
                      const cellClass = isProjected ? 'bg-amber-50/30' : '';

                      return (
                        <td
                          key={result.fiscalYear}
                          className={`p-4 text-right ${cellClass}`}>

                            <div className="flex flex-col items-end">
                              <span className={`text-sm font-mono ${isProjected ? 'text-amber-900 font-bold' : 'text-slate-900'}`}>
                                {formatValue(value, metric.format)}
                              </span>
                              {change !== null &&
                            <span
                              className={`text-xs font-medium flex items-center mt-1 ${change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-slate-500'}`}>

                                  {change > 0 ?
                              <TrendingUp className="h-3 w-3 mr-1" /> :

                              <TrendingDown className="h-3 w-3 mr-1" />
                              }
                                  {change > 0 ? '+' : ''}
                                  {change.toFixed(1)}%
                                </span>
                            }
                            </div>
                          </td>);

                    })}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Anomaly Detection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingDown className="h-5 w-5 mr-2 text-amber-600" />
              Anomaly Detection
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnomalyList anomalies={mockAnomalies[companyId || ''] || []} />
          </CardContent>
        </Card>

        {/* Key Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Consolidated Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-4 bg-blue-50 rounded-lg border border-blue-100">
                <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-900">
                    Consistent Growth Trajectory
                  </p>
                  <p className="text-sm text-blue-700">
                    Revenue has grown from ${sortedResults[0].metrics.revenue}M
                    (FY {sortedResults[0].fiscalYear}) to $
                    {latestResult.metrics.revenue}M (FY{' '}
                    {latestResult.fiscalYear}), representing a{' '}
                    {(
                    (latestResult.metrics.revenue -
                    sortedResults[0].metrics.revenue) /
                    sortedResults[0].metrics.revenue *
                    100).
                    toFixed(1)}
                    % increase over {sortedResults.length} years.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg border border-green-100">
                <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-900">
                    Improving Profitability
                  </p>
                  <p className="text-sm text-green-700">
                    EBITDA margin improved from{' '}
                    {sortedResults[0].metrics.ebitdaMargin.toFixed(1)}% to{' '}
                    {latestResult.metrics.ebitdaMargin.toFixed(1)}%,
                    demonstrating enhanced operational efficiency.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-4 bg-purple-50 rounded-lg border border-purple-100">
                <FileText className="h-5 w-5 text-purple-600 mt-0.5" />
                <div>
                  <p className="font-medium text-purple-900">
                    Improving Profitability
                  </p>
                  <p className="text-sm text-purple-700">
                    All {results.length} periods audited by{' '}
                    {getDocumentInfo(latestResult.fiscalYear)?.auditFirm}
                    with unqualified opinions, indicating strong financial
                    reporting standards.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </Layout>);

}