import { useState, useCallback } from 'react';

interface GridPosition {
  row: number;
  col: number;
}

export function useGridNavigation(
initialRow: number = 0,
initialCol: number = 0,
maxRows: number,
maxCols: number)
{
  const [selectedCell, setSelectedCell] = useState<GridPosition>({
    row: initialRow,
    col: initialCol
  });

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Only navigate if not editing (simplified for this hook, usually handled by checking edit mode)
      // In a real app, we'd check if the user is currently typing in an input

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          setSelectedCell((prev) => ({
            ...prev,
            row: Math.max(0, prev.row - 1)
          }));
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedCell((prev) => ({
            ...prev,
            row: Math.min(maxRows - 1, prev.row + 1)
          }));
          break;
        case 'ArrowLeft':
          e.preventDefault();
          setSelectedCell((prev) => ({
            ...prev,
            col: Math.max(0, prev.col - 1)
          }));
          break;
        case 'ArrowRight':
          e.preventDefault();
          setSelectedCell((prev) => ({
            ...prev,
            col: Math.min(maxCols - 1, prev.col + 1)
          }));
          break;
        case 'Tab':
          e.preventDefault();
          if (e.shiftKey) {
            setSelectedCell((prev) => ({
              ...prev,
              col: Math.max(0, prev.col - 1)
            }));
          } else {
            setSelectedCell((prev) => ({
              ...prev,
              col: Math.min(maxCols - 1, prev.col + 1)
            }));
          }
          break;
        case 'Enter':
          e.preventDefault();
          if (e.shiftKey) {
            setSelectedCell((prev) => ({
              ...prev,
              row: Math.max(0, prev.row - 1)
            }));
          } else {
            setSelectedCell((prev) => ({
              ...prev,
              row: Math.min(maxRows - 1, prev.row + 1)
            }));
          }
          break;
      }
    },
    [maxRows, maxCols]
  );

  return {
    selectedCell,
    setSelectedCell,
    handleKeyDown
  };
}