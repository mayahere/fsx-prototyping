import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
interface MetricCardProps {
  label: string;
  value: string | number;
  change?: number;
  format?: 'currency' | 'percentage' | 'number' | 'ratio';
  prefix?: string;
  suffix?: string;
}
export function MetricCard({
  label,
  value,
  change,
  format = 'number',
  prefix,
  suffix
}: MetricCardProps) {
  const formatValue = (val: string | number) => {
    if (typeof val === 'string') return val;
    switch (format) {
      case 'currency':
        return `$${val.toLocaleString()}M`;
      case 'percentage':
        return `${val.toFixed(1)}%`;
      case 'ratio':
        return val.toFixed(2);
      default:
        return val.toLocaleString();
    }
  };
  const getTrendIcon = () => {
    if (change === undefined) return null;
    if (change > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-slate-400" />;
  };
  const getTrendColor = () => {
    if (change === undefined) return '';
    if (change > 0) return 'text-green-600';
    if (change < 0) return 'text-red-600';
    return 'text-slate-500';
  };
  return (
    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm font-medium text-slate-600 uppercase tracking-wide">
          {label}
        </p>
        {getTrendIcon()}
      </div>

      <div className="space-y-1">
        <p className="text-3xl font-bold text-slate-900">
          {prefix}
          {formatValue(value)}
          {suffix}
        </p>

        {change !== undefined &&
        <p className={`text-sm font-medium ${getTrendColor()}`}>
            {change > 0 ? '+' : ''}
            {change.toFixed(1)}% YoY
          </p>
        }
      </div>
    </div>);

}