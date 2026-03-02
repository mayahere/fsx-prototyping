import { useState } from 'react'
import { Anomaly } from '../types'
import {
  AlertTriangle,
  AlertCircle,
  Info,
  ChevronDown,
  ChevronUp,
  Zap,
  GitBranch,
  ArrowRightLeft,
} from 'lucide-react'
import { Badge } from './ui/Badge'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts'
interface AnomalyListProps {
  anomalies: Anomaly[]
}
export function AnomalyList({ anomalies }: AnomalyListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  if (anomalies.length === 0) {
    return (
      <div className="text-center py-8 text-slate-500">
        <Info className="h-8 w-8 mx-auto mb-2 opacity-40" />
        <p className="text-sm">No anomalies detected</p>
      </div>
    )
  }
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <AlertTriangle className="h-5 w-5 text-red-500" />
      case 'medium':
        return <AlertCircle className="h-5 w-5 text-amber-500" />
      case 'low':
        return <Info className="h-5 w-5 text-blue-500" />
      default:
        return <Info className="h-5 w-5 text-slate-400" />
    }
  }
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'unusual_change':
        return <Zap className="h-3.5 w-3.5" />
      case 'trend_break':
        return <GitBranch className="h-3.5 w-3.5" />
      case 'inconsistent_ratio':
        return <ArrowRightLeft className="h-3.5 w-3.5" />
      default:
        return null
    }
  }
  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'unusual_change':
        return 'Unusual Change'
      case 'trend_break':
        return 'Trend Break'
      case 'inconsistent_ratio':
        return 'Ratio Mismatch'
      default:
        return type
    }
  }
  const getSeverityColors = (severity: string) => {
    switch (severity) {
      case 'high':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          accent: '#ef4444',
          light: '#fef2f2',
        }
      case 'medium':
        return {
          bg: 'bg-amber-50',
          border: 'border-amber-200',
          accent: '#f59e0b',
          light: '#fffbeb',
        }
      case 'low':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          accent: '#3b82f6',
          light: '#eff6ff',
        }
      default:
        return {
          bg: 'bg-slate-50',
          border: 'border-slate-200',
          accent: '#64748b',
          light: '#f8fafc',
        }
    }
  }
  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }
  // Sort by severity (high first)
  const sortedAnomalies = [...anomalies].sort((a, b) => {
    const order = {
      high: 0,
      medium: 1,
      low: 2,
    }
    return order[a.severity] - order[b.severity]
  })
  return (
    <div className="space-y-3">
      {sortedAnomalies.map((anomaly) => {
        const isExpanded = expandedId === anomaly.id
        const colors = getSeverityColors(anomaly.severity)
        const anomalyPoint = anomaly.trendData?.find((d) => d.isAnomaly)
        return (
          <div
            key={anomaly.id}
            className={`rounded-lg border ${colors.border} ${colors.bg} overflow-hidden transition-all duration-200`}
          >
            {/* Header - Always visible */}
            <button
              onClick={() => toggleExpand(anomaly.id)}
              className="w-full p-4 text-left flex items-start gap-3 hover:bg-black/[0.02] transition-colors"
            >
              <div className="mt-0.5 flex-shrink-0">
                {getSeverityIcon(anomaly.severity)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h4 className="font-semibold text-slate-900 text-sm">
                    {anomaly.metric}
                  </h4>
                  <span className="text-xs text-slate-500">
                    FY {anomaly.fiscalYear}
                  </span>
                  <Badge
                    variant={
                      anomaly.severity === 'high'
                        ? 'error'
                        : anomaly.severity === 'medium'
                          ? 'warning'
                          : 'default'
                    }
                    className="text-[10px] px-1.5 py-0"
                  >
                    {anomaly.severity.toUpperCase()}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">
                  {anomaly.description}
                </p>
              </div>

              <div className="flex-shrink-0 text-slate-400">
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </div>
            </button>

            {/* Expanded Content */}
            {isExpanded && (
              <div className="px-4 pb-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
                {/* Type Badge */}
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                    {getTypeIcon(anomaly.type)}
                    {getTypeLabel(anomaly.type)}
                  </span>
                </div>

                {/* Chart */}
                {anomaly.trendData && anomaly.trendData.length > 0 && (
                  <div className="bg-white rounded-lg border border-slate-200 p-3">
                    <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider mb-2">
                      Historical Trend
                    </p>
                    <ResponsiveContainer width="100%" height={120}>
                      {anomaly.type === 'inconsistent_ratio' &&
                      anomaly.relatedTrendData ? (
                        <BarChart
                          data={anomaly.trendData.map((d) => ({
                            year: d.year,
                            primary: d.value,
                            isAnomaly: d.isAnomaly,
                          }))}
                          margin={{
                            top: 5,
                            right: 5,
                            bottom: 5,
                            left: 5,
                          }}
                        >
                          <XAxis
                            dataKey="year"
                            tick={{
                              fontSize: 10,
                              fill: '#94a3b8',
                            }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis hide />
                          <Tooltip
                            contentStyle={{
                              fontSize: 11,
                              borderRadius: 6,
                              border: '1px solid #e2e8f0',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            }}
                            formatter={(value: number) => [
                              `$${value}M`,
                              anomaly.metric.split(' vs ')[0],
                            ]}
                          />
                          <Bar dataKey="primary" radius={[4, 4, 0, 0]}>
                            {anomaly.trendData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={
                                  entry.isAnomaly ? colors.accent : '#cbd5e1'
                                }
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      ) : (
                        <LineChart
                          data={anomaly.trendData}
                          margin={{
                            top: 5,
                            right: 5,
                            bottom: 5,
                            left: 5,
                          }}
                        >
                          <XAxis
                            dataKey="year"
                            tick={{
                              fontSize: 10,
                              fill: '#94a3b8',
                            }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis hide />
                          <Tooltip
                            contentStyle={{
                              fontSize: 11,
                              borderRadius: 6,
                              border: '1px solid #e2e8f0',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            }}
                            formatter={(value: number) => [
                              anomaly.metric.includes('Margin') ||
                              anomaly.metric.includes('Growth')
                                ? `${value}%`
                                : `$${value}M`,
                              anomaly.metric,
                            ]}
                          />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#94a3b8"
                            strokeWidth={2}
                            dot={(props) => {
                              const { cx, cy, payload } = props
                              if (payload.isAnomaly) {
                                return (
                                  <g key={`dot-${payload.year}`}>
                                    <circle
                                      cx={cx}
                                      cy={cy}
                                      r={8}
                                      fill={colors.light}
                                      stroke={colors.accent}
                                      strokeWidth={2}
                                    />
                                    <circle
                                      cx={cx}
                                      cy={cy}
                                      r={4}
                                      fill={colors.accent}
                                    />
                                  </g>
                                )
                              }
                              return (
                                <circle
                                  key={`dot-${payload.year}`}
                                  cx={cx}
                                  cy={cy}
                                  r={3}
                                  fill="#94a3b8"
                                />
                              )
                            }}
                          />
                          {anomaly.expectedValue && anomalyPoint && (
                            <ReferenceLine
                              y={anomaly.expectedValue}
                              stroke="#10b981"
                              strokeDasharray="4 4"
                              strokeWidth={1}
                            />
                          )}
                        </LineChart>
                      )}
                    </ResponsiveContainer>

                    {/* Chart Legend */}
                    <div className="flex items-center justify-center gap-4 mt-2 text-[10px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor: colors.accent,
                          }}
                        />
                        Anomaly
                      </span>
                      {anomaly.expectedValue && (
                        <span className="flex items-center gap-1">
                          <span
                            className="w-3 h-0.5 bg-emerald-500"
                            style={{
                              borderStyle: 'dashed',
                            }}
                          />
                          Expected
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Values Comparison */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white rounded-lg border border-slate-200 p-3">
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                      Actual
                    </p>
                    <p className="text-lg font-semibold text-slate-900 font-mono">
                      {anomaly.metric.includes('Margin') ||
                      anomaly.metric.includes('Growth')
                        ? `${anomaly.value}%`
                        : `$${anomaly.value.toLocaleString()}M`}
                    </p>
                  </div>
                  {anomaly.expectedValue && (
                    <div className="bg-white rounded-lg border border-slate-200 p-3">
                      <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                        Expected
                      </p>
                      <p className="text-lg font-semibold text-emerald-600 font-mono">
                        {anomaly.metric.includes('Margin') ||
                        anomaly.metric.includes('Growth')
                          ? `${anomaly.expectedValue}%`
                          : `$${anomaly.expectedValue.toLocaleString()}M`}
                      </p>
                    </div>
                  )}
                </div>

                {/* Business Impact */}
                {anomaly.businessImpact && (
                  <div className="bg-white rounded-lg border border-slate-200 p-3">
                    <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-1">
                      Why It Matters
                    </p>
                    <p className="text-sm text-slate-700">
                      {anomaly.businessImpact}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}