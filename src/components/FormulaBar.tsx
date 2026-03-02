import React from 'react';
import { FunctionSquare } from 'lucide-react';
interface FormulaBarProps {
  value: string;
  onChange: (value: string) => void;
  selectedCellLabel?: string;
}
export function FormulaBar({
  value,
  onChange,
  selectedCellLabel
}: FormulaBarProps) {
  return (
    <div className="flex items-center h-10 border-b border-slate-200 bg-white px-2 space-x-2">
      <div className="w-16 flex-shrink-0 flex items-center justify-center border-r border-slate-200 pr-2">
        <span className="text-xs font-mono font-medium text-slate-500 truncate">
          {selectedCellLabel || ''}
        </span>
      </div>
      <div className="flex-shrink-0 text-slate-400">
        <FunctionSquare className="h-4 w-4" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 h-full text-sm font-mono focus:outline-none text-slate-900 placeholder:text-slate-300"
        placeholder="Select a cell to edit..." />

    </div>);

}