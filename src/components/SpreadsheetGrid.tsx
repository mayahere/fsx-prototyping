import React, { useEffect, useState } from 'react';
import { GridRow, CellData } from '../types';
import { useGridNavigation } from '../hooks/useGridNavigation';
import { Tooltip } from './ui/Tooltip';
import { Sparkles, MessageSquare, CornerDownRight } from 'lucide-react';
interface SpreadsheetGridProps {
  data: GridRow[];
  onCellChange: (rowId: string, colId: string, value: string) => void;
  onSelectionChange: (cell: CellData | null) => void;
}
export function SpreadsheetGrid({
  data,
  onCellChange,
  onSelectionChange
}: SpreadsheetGridProps) {
  const columns = ['2021', '2022', '2023']; // In real app, this would be dynamic
  const { selectedCell, setSelectedCell, handleKeyDown } = useGridNavigation(
    0,
    0,
    data.length,
    columns.length
  );
  const [editingCell, setEditingCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  // Notify parent of selection change
  useEffect(() => {
    const row = data[selectedCell.row];
    if (row) {
      const colKey = columns[selectedCell.col];
      const cell = row.cells[colKey];
      onSelectionChange(cell || null);
    }
  }, [selectedCell, data, onSelectionChange]);
  const handleCellClick = (rowIndex: number, colIndex: number) => {
    setSelectedCell({
      row: rowIndex,
      col: colIndex
    });
    setEditingCell(null);
  };
  const handleDoubleClick = (rowIndex: number, colIndex: number) => {
    setEditingCell({
      row: rowIndex,
      col: colIndex
    });
  };
  const renderCellContent = (
  cell: CellData,
  isSelected: boolean,
  isEditing: boolean) =>
  {
    if (isEditing) {
      return (
        <input
          autoFocus
          className="w-full h-full border-none outline-none bg-white px-2 font-mono text-right text-sm"
          defaultValue={cell.formula || cell.value}
          onBlur={(e) => {
            setEditingCell(null);
            // Find row ID and col ID to update
            // Ideally we pass these down or look them up
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setEditingCell(null);
            }
          }} />);


    }
    return (
      <div className="w-full h-full flex items-center justify-end px-2 relative group">
        {cell.isAiSuggested &&
        <div className="absolute top-0 right-0 w-2 h-2">
            <div className="absolute top-0 right-0 border-t-[6px] border-r-[6px] border-t-transparent border-r-purple-500" />
          </div>
        }

        {cell.formula &&
        <div className="absolute top-0 left-0 w-2 h-2">
            <div className="absolute top-0 left-0 border-t-[6px] border-l-[6px] border-t-green-500 border-l-transparent rotate-180" />
          </div>
        }

        <span
          className={`font-mono text-sm ${cell.isAiSuggested ? 'text-purple-700' : 'text-slate-900'}`}>

          {typeof cell.value === 'number' ?
          cell.value.toLocaleString(undefined, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
          }) :
          cell.value}
        </span>
      </div>);

  };
  return (
    <div
      className="flex-1 overflow-auto bg-white outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}>

      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-10 bg-slate-50 shadow-sm">
          <tr>
            <th className="w-12 border border-slate-200 bg-slate-100 p-2 text-xs font-semibold text-slate-500">
              #
            </th>
            <th className="w-64 border border-slate-200 bg-slate-50 p-2 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Account
            </th>
            {columns.map((col) =>
            <th
              key={col}
              className="w-32 border border-slate-200 bg-slate-50 p-2 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">

                {col}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) =>
          <tr key={row.id} className="group hover:bg-slate-50/50">
              {/* Row Number */}
              <td className="border border-slate-200 bg-slate-50 text-center text-xs text-slate-400 font-mono select-none">
                {rowIndex + 1}
              </td>

              {/* Account Label */}
              <td className="border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 select-none">
                {row.label}
              </td>

              {/* Data Cells */}
              {columns.map((col, colIndex) => {
              const cell = row.cells[col];
              const isSelected =
              selectedCell.row === rowIndex && selectedCell.col === colIndex;
              const isEditing =
              editingCell?.row === rowIndex && editingCell?.col === colIndex;
              return (
                <td
                  key={`${row.id}-${col}`}
                  className={`
                      border border-slate-200 p-0 relative cursor-cell transition-colors duration-75
                      ${isSelected ? 'ring-2 ring-blue-500 ring-inset z-10 bg-blue-50/10' : ''}
                      ${cell.isAiSuggested ? 'bg-purple-50/30' : ''}
                    `}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  onDoubleClick={() => handleDoubleClick(rowIndex, colIndex)}>

                    {renderCellContent(cell, isSelected, isEditing)}
                  </td>);

            })}
            </tr>
          )}
        </tbody>
      </table>
    </div>);

}