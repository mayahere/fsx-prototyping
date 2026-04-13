import { Fragment } from 'react';
import { ChevronDown, ChevronRight, ScanSearch } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from './ui/Table';

export interface PdfLocation {
    top: number;    // % from top of image
    left: number;   // % from left of image
    width: number;  // % width of image
    height: number; // % height of image
}

interface SpreadingSourceLine {
    id: string;
    description: string;
    periodValues: number[];
    match?: number;
    notes?: number[];
    pdfLocation?: PdfLocation;
}

export interface SpreadingRowItem {
    id: string;
    account: string;
    note?: string;
    periodValues: number[];
    isExpanded?: boolean;
    subRows?: SpreadingRowItem[]; // Nested categories
    sourceLines?: SpreadingSourceLine[];
}

interface SpreadingTableProps {
    data: SpreadingRowItem[];
    onToggleExpand?: (id: string) => void;
    isLoading?: boolean;
    onSourceLineClick?: (lineId: string, location: PdfLocation) => void;
    activeHighlightId?: string | null;
}

export function SpreadingTable({ data, onToggleExpand, onSourceLineClick, activeHighlightId }: SpreadingTableProps) {
    const periods = ['Q1 2023', 'Q2 2023', 'Q3 2023', 'Q4 2023'];

    const renderRow = (row: SpreadingRowItem, level: number = 0) => {
        const hasChildren = (row.sourceLines && row.sourceLines.length > 0) || (row.subRows && row.subRows.length > 0);
        
        const paddingLeft = level * 1.5; // indent step

        return (
            <Fragment key={row.id}>
                <TableRow 
                    className={`hover:bg-slate-50 group font-medium cursor-pointer ${hasChildren ? 'bg-slate-50/50' : ''}`}
                    onClick={() => onToggleExpand && onToggleExpand(row.id)}
                >
                        <TableCell className="w-8 py-2 text-center text-slate-400 text-xs">
                        {hasChildren ? (
                            row.isExpanded ? 
                                <ChevronDown className="h-3 w-3 inline text-slate-600" /> : 
                                <ChevronRight className="h-3 w-3 inline text-slate-600" />
                        ) : (
                            <span className="w-3 inline-block"></span>
                        )}
                        </TableCell>
                        <TableCell className="py-2 text-slate-900 group relative" style={{ paddingLeft: `${paddingLeft + 1}rem` }}>
                            <div className="flex items-center justify-between pr-4">
                                <span>{row.account}</span>
                            </div>
                        </TableCell>
                        <TableCell className="py-2 text-right text-slate-500 underline decoration-slate-300 decoration-dotted underline-offset-4">{row.note}</TableCell>
                        {row.periodValues.map((val, idx) => (
                            <TableCell key={idx} className="py-2 text-right font-mono text-slate-900 border-l border-slate-100 bg-slate-50/30">
                                {val.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                            </TableCell>
                        ))}
                </TableRow>
                
                {/* Recursive Children (SubRows) */}
                {row.isExpanded && row.subRows && row.subRows.map(subRow => renderRow(subRow, level + 1))}

                {/* Source Lines (Leaf Children) */}
                {row.isExpanded && row.sourceLines && row.sourceLines.map(line => {
                    const isActive = line.id === activeHighlightId;
                    const isTraceable = !!line.pdfLocation;
                    return (
                        <TableRow
                            key={line.id}
                            className={`group border-0 transition-colors ${isTraceable ? 'cursor-pointer' : ''} ${isActive ? 'bg-amber-50 hover:bg-amber-100/70' : 'bg-slate-50/30 hover:bg-slate-100/50'}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (isTraceable && onSourceLineClick) {
                                    onSourceLineClick(line.id, line.pdfLocation!);
                                }
                            }}
                        >
                            <TableCell></TableCell>
                            <TableCell className="py-1.5 text-xs text-slate-500 flex items-center" style={{ paddingLeft: `${paddingLeft + 2.5}rem` }}>
                                <span className={`w-1.5 h-1.5 rounded-full mr-2 shrink-0 ${isActive ? 'bg-amber-500' : 'bg-blue-400'}`}></span>
                                {line.description}
                                {isTraceable && (
                                    <ScanSearch className={`ml-1.5 h-3 w-3 shrink-0 transition-colors ${isActive ? 'text-amber-600' : 'text-slate-300 group-hover:text-slate-500'}`} />
                                )}
                            </TableCell>
                            <TableCell className="py-1.5 text-right">
                                {(line.notes && line.notes.length > 0) ? (
                                    <div className="flex justify-end gap-1 flex-wrap">
                                        {line.notes?.map(n => (
                                            <span key={`n-${n}`} className="bg-yellow-50 text-yellow-700 px-1.5 rounded border border-yellow-200 text-[10px] shadow-sm">{n}</span>
                                        ))}
                                    </div>
                                ) : null}
                            </TableCell>
                            {line.periodValues.map((val, idx) => (
                                <TableCell key={idx} className={`py-1.5 text-right font-mono text-xs border-l border-slate-100 ${isActive ? 'text-amber-700 font-semibold' : 'text-slate-500'}`}>
                                    {val.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                                </TableCell>
                            ))}
                        </TableRow>
                    );
                })}
            </Fragment>
        );
    };

    return (
        <Table>
            <TableHeader className="bg-slate-50 sticky top-0 z-10">
                <TableRow>
                    <TableHead className="w-8"></TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead className="w-16 text-right">Note</TableHead>
                    {periods.map(period => (
                        <TableHead key={period} className="w-24 text-right">{period}</TableHead>
                    ))}
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.map((row) => renderRow(row))}
            </TableBody>
        </Table>
    );
}
