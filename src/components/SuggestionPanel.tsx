import React from 'react';
import { Sparkles, Check, X, ChevronUp, ChevronDown, Info, ScanSearch } from 'lucide-react';
import { AiSuggestion, PdfLocation } from '../types';
import { Badge } from './ui/Badge';
import { Tooltip } from './ui/Tooltip';
import { spreadingRules } from '../utils/mockData';
import { AgenticChat } from './AgenticChat';

const getRuleName = (id: string) => spreadingRules.find(r => r.id === id)?.name;

interface SuggestionPanelProps {
  suggestions: AiSuggestion[];
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  onUpdateSuggestion?: (id: string, updates: Partial<AiSuggestion>) => void;
  onSuggestionGenerated?: (suggestion: any) => void;
  mode?: 'drawer' | 'embedded';
  view?: 'grid' | 'table';
  onSourceLineClick?: (id: string, location: PdfLocation) => void;
  activeHighlightId?: string | null;
}

export function SuggestionPanel({
  suggestions,
  onAccept,
  onReject,
  isOpen,
  onToggle,
  onUpdateSuggestion,
  onSuggestionGenerated,
  mode = 'drawer',
  view = 'grid',
  onSourceLineClick,
  activeHighlightId,
}: SuggestionPanelProps) {
  const [editingState, setEditingState] = React.useState<{ id: string; field: string; value: string | number } | null>(null);
  const [activeView, setActiveView] = React.useState<'table' | 'chat'>('table');
  const [panelHeight, setPanelHeight] = React.useState(350); // Default height in px
  const [isResizing, setIsResizing] = React.useState(false);

  // Reset view when opening/closing or changing initial view prop
  React.useEffect(() => {
     if (isOpen) setActiveView('table');
  }, [isOpen]);

  // Resize Logic
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
        if (!isResizing) return;
        
        // Calculate new height (Distance from bottom of window)
        const newHeight = window.innerHeight - e.clientY;
        
        // Clamp height (min 200px, max 80vh)
        const maxHeight = window.innerHeight * 0.8;
        if (newHeight >= 200 && newHeight <= maxHeight) {
            setPanelHeight(newHeight);
        }
    };

    const handleMouseUp = () => {
        setIsResizing(false);
        document.body.style.cursor = 'default';
        document.body.style.userSelect = 'auto'; // Re-enable selection
    };

    if (isResizing) {
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = 'row-resize';
        document.body.style.userSelect = 'none'; // Prevent text selection while dragging
    }

    return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = 'default';
        document.body.style.userSelect = 'auto';
    };
  }, [isResizing]);

  const handleResizeStart = (e: React.MouseEvent) => {
      e.preventDefault();
      setIsResizing(true);
  };

  const handleEditClick = (id: string, field: string, currentValue: string | number) => {
    setEditingState({ id, field, value: currentValue });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingState(prev => prev ? { ...prev, value: e.target.value } : null);
  };

  const handleEditSave = (id: string, field: string) => {
    if (!editingState) return;
    
    let finalValue: any = editingState.value;
    let update: Partial<AiSuggestion> = {};

    // Handle Period Value Updates (periodValue-0, periodValue-1, etc.)
    if (field.startsWith('periodValue-')) {
        const periodIndex = parseInt(field.split('-')[1]);
        if (!isNaN(periodIndex)) {
             // We need the current values to update array
             const currentSuggestion = suggestions.find(s => s.id === id);
             if (currentSuggestion) {
                 const newPeriodValues = [...(currentSuggestion.periodValues || [])];
                 // Ensure array has enough elements if it was empty/undefined
                 while (newPeriodValues.length <= periodIndex) newPeriodValues.push(0);
                 
                 const parsedVal = parseFloat(finalValue.toString().replace(/,/g, ''));
                 newPeriodValues[periodIndex] = isNaN(parsedVal) ? 0 : parsedVal;
                 update = { periodValues: newPeriodValues };
             }
        }
    }
    // Handle Notes
    else if (field === 'notes' && typeof finalValue === 'string') {
        finalValue = finalValue.split(',')
            .map(s => parseInt(s.trim()))
            .filter(n => !isNaN(n));
        update = { [field]: finalValue };
    }
    // Handle SourceLine / TargetAccount
    else {
        update = { [field]: finalValue };
    }
    
    // Also track edited fields if possible
    if (onUpdateSuggestion) {
      onUpdateSuggestion(id, update);
    }
    
    setEditingState(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string, field: string) => {
    if (e.key === 'Enter') {
      handleEditSave(id, field);
    } else if (e.key === 'Escape') {
      setEditingState(null);
    }
  };

  const containerClasses = mode === 'drawer' 
    ? `fixed bottom-0 right-0 left-0 bg-white border-t border-slate-200 shadow-xl z-30 flex flex-col transition-transform duration-300 ${isOpen ? 'translate-y-0' : 'translate-y-[calc(100%-40px)]'}`
    : `flex flex-col bg-slate-50/50 transition-all duration-300 ${isOpen ? 'h-[35%]' : 'h-10'}`;

  const drawerStyle = mode === 'drawer' && isOpen ? { height: `${panelHeight}px` } : {};

  // Grid View Content
  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {suggestions.map((suggestion) => {
      const ruleName = getRuleName(suggestion.appliedRuleId || '');
      const isActive = suggestion.id === activeHighlightId;
      const isTraceable = !!suggestion.pdfLocation;
      return (
        <div
          key={suggestion.id}
          className={`p-4 rounded-lg border shadow-sm flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-300 ${isActive ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'}`}>

          <div className="flex justify-between items-start mb-3">
            <Badge
              variant={
              suggestion.confidence > 90 ?
              'success' :
              suggestion.confidence > 70 ?
              'warning' :
              'neutral'
              }>

              {suggestion.confidence}% Match
            </Badge>
            <div className="flex space-x-1">
              <button
                onClick={() => onReject(suggestion.id)}
                className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                title="Reject">

                <X className="h-4 w-4" />
              </button>
              <button
                onClick={() => onAccept(suggestion.id)}
                className="p-1 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                title="Accept">

                <Check className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2 mb-3 flex-1">
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Source Line
              </p>
              <div className="flex items-center gap-1.5">
                <div
                  className="flex-1 font-medium text-slate-900 cursor-pointer hover:bg-slate-50 rounded px-1 -ml-1"
                  onDoubleClick={() => handleEditClick(suggestion.id, 'sourceLine', suggestion.sourceLine)}
                >
                   {editingState?.id === suggestion.id && editingState.field === 'sourceLine' ? (
                      <input
                          autoFocus
                          className="w-full text-sm border border-blue-500 rounded px-1"
                          value={editingState.value}
                          onChange={handleEditChange}
                          onBlur={() => handleEditSave(suggestion.id, 'sourceLine')}
                          onKeyDown={(e) => handleKeyDown(e, suggestion.id, 'sourceLine')}
                      />
                   ) : (
                       <span className={`${isActive ? 'text-amber-700' : ''} ${suggestion.editedFields?.includes('sourceLine') ? 'text-blue-600 font-semibold' : ''}`}>
                           {suggestion.sourceLine}
                           {suggestion.editedFields?.includes('sourceLine') && <span className="ml-0.5 text-[8px] align-top text-blue-500">●</span>}
                       </span>
                   )}
                </div>
                {isTraceable && (
                    <button
                        title="Trace in PDF"
                        className={`shrink-0 p-1 rounded transition-colors ${isActive ? 'text-amber-600 bg-amber-100' : 'text-slate-300 hover:text-slate-600 hover:bg-slate-100'}`}
                        onClick={() => onSourceLineClick?.(suggestion.id, suggestion.pdfLocation!)}
                    >
                        <ScanSearch className="h-3.5 w-3.5" />
                    </button>
                )}
              </div>
            </div>
            <div className="flex justify-center text-slate-300">
              <ChevronDown className="h-4 w-4" />
            </div>

            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Target Account
              </p>
              <div 
                className="font-medium text-purple-700 cursor-pointer hover:bg-slate-50 rounded px-1 -ml-1"
                onDoubleClick={() => handleEditClick(suggestion.id, 'targetAccount', suggestion.targetAccount)}
              >
                 {editingState?.id === suggestion.id && editingState.field === 'targetAccount' ? (
                    <input 
                        autoFocus
                        className="w-full text-sm border border-blue-500 rounded px-1"
                        value={editingState.value}
                        onChange={handleEditChange}
                        onBlur={() => handleEditSave(suggestion.id, 'targetAccount')}
                        onKeyDown={(e) => handleKeyDown(e, suggestion.id, 'targetAccount')}
                    />
                 ) : (
                     <span className={suggestion.editedFields?.includes('targetAccount') ? "text-blue-600 font-semibold" : ""}>
                         {suggestion.targetAccount}
                         {suggestion.editedFields?.includes('targetAccount') && <span className="ml-0.5 text-[8px] align-top text-blue-500">●</span>}
                     </span>
                 )}
              </div>
            </div>
            
            {/* Page Reference Editing */}
             <div className="pt-2">
                 <p className="text-xs text-slate-500 uppercase tracking-wider">Pages</p>
                 <div 
                   className="text-xs text-slate-600 cursor-pointer hover:bg-slate-100 p-1 rounded -ml-1"
                   onDoubleClick={() => handleEditClick(suggestion.id, 'notes', suggestion.notes?.join(', ') || '')}
                 >
                     {editingState?.id === suggestion.id && editingState.field === 'notes' ? (
                         <input
                             autoFocus
                             className="w-full text-xs border border-blue-500 rounded px-1 py-0.5"
                             value={editingState.value}
                             onChange={handleEditChange}
                             onBlur={() => handleEditSave(suggestion.id, 'notes')} 
                             onKeyDown={(e) => handleKeyDown(e, suggestion.id, 'notes')}
                         />
                     ) : (
                         <span className={suggestion.editedFields?.includes('notes') ? "text-blue-600 font-semibold" : ""}>
                             {suggestion.notes?.length ? suggestion.notes.join(', ') : '-'}
                             {suggestion.editedFields?.includes('notes') && <span className="ml-0.5 text-[8px] align-top text-blue-500">●</span>}
                         </span>
                     )}
                 </div>
             </div>

            {ruleName &&
            <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-1">
                  <span className="text-xs text-slate-500">Rule:</span>
                  <span className="text-xs font-medium text-blue-600">
                    {ruleName}
                  </span>
                  {suggestion.reasoning &&
                <Tooltip content={suggestion.reasoning}>
                      <Info className="h-3 w-3 text-slate-400" />
                    </Tooltip>
                }
                </div>
              </div>
            }
          </div>

          {/* Grid View Values */}
          <div className="pt-3 border-t border-slate-100">
            <div className="grid grid-cols-4 gap-1 text-center">
                {['Q1', 'Q2', 'Q3', 'Q4'].map(p => <span key={p} className="text-[10px] text-slate-400">{p}</span>)}
                {(suggestion.periodValues || [0,0,0,0]).map((val, pIdx) => (
                    <span key={pIdx} className="text-xs font-mono text-slate-700">
                        {val.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </span>
                ))}
            </div>
          </div>
        </div>);
      })}
    </div>
  );

  // Table View Content
  const renderTableView = () => (
    <div className="w-full overflow-x-auto">
        <div className="min-w-[1000px]"> {/* Ensure minimum width for scrolling */}
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0 z-10">
                    <tr>
                        <th className="px-4 py-3 w-10 text-center">#</th>
                        <th className="px-4 py-3 w-1/4">Source Line</th>
                        <th className="px-4 py-3 w-1/4">Target Account</th>
                        <th className="px-4 py-3 w-32">Notes</th>
                        <th className="px-4 py-3 text-right w-24">Q1 2023</th>
                        <th className="px-4 py-3 text-right w-24">Q2 2023</th>
                        <th className="px-4 py-3 text-right w-24">Q3 2023</th>
                        <th className="px-4 py-3 text-right w-24">Q4 2023</th>
                        <th className="px-4 py-3 text-center w-24">% Match</th>
                        <th className="px-4 py-3 text-center w-24">Action</th>
                    </tr>
                </thead>
                <tbody>
                    {suggestions.map((suggestion, idx) => {
                        const isActive = suggestion.id === activeHighlightId;
                        const isTraceable = !!suggestion.pdfLocation;
                        return (
                        <tr
                            key={suggestion.id}
                            className={`border-b border-slate-100 transition-colors ${isActive ? 'bg-amber-50 hover:bg-amber-100/70' : 'bg-white hover:bg-slate-50'}`}
                        >
                            <td className="px-4 py-3 text-center text-slate-400 text-xs">{idx + 1}</td>
                            <td
                                className="px-4 py-3 text-xs"
                                onDoubleClick={() => handleEditClick(suggestion.id, 'sourceLine', suggestion.sourceLine)}
                            >
                                {editingState?.id === suggestion.id && editingState.field === 'sourceLine' ? (
                                    <input
                                        autoFocus
                                        className="w-full text-xs border border-blue-500 rounded px-1 py-0.5"
                                        value={editingState.value}
                                        onChange={handleEditChange}
                                        onBlur={() => handleEditSave(suggestion.id, 'sourceLine')}
                                        onKeyDown={(e) => handleKeyDown(e, suggestion.id, 'sourceLine')}
                                    />
                                ) : (
                                    <div className="flex items-center gap-1.5 group/trace">
                                        <span className={`font-semibold ${isActive ? 'text-amber-700' : 'text-slate-700'} ${suggestion.editedFields?.includes('sourceLine') ? 'text-blue-600' : ''}`}>
                                            {suggestion.sourceLine}
                                            {suggestion.editedFields?.includes('sourceLine') && <span className="ml-0.5 text-[8px] align-top text-blue-500">●</span>}
                                        </span>
                                        {isTraceable && (
                                            <button
                                                title="Trace in PDF"
                                                className={`shrink-0 p-0.5 rounded transition-colors ${isActive ? 'text-amber-600 bg-amber-100' : 'text-slate-300 hover:text-slate-600 hover:bg-slate-100'}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onSourceLineClick?.(suggestion.id, suggestion.pdfLocation!);
                                                }}
                                            >
                                                <ScanSearch className="h-3 w-3" />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </td>
                            <td 
                                className="px-4 py-3 text-slate-600 text-xs cursor-pointer hover:bg-slate-100"
                                onDoubleClick={() => handleEditClick(suggestion.id, 'targetAccount', suggestion.targetAccount)}
                            >
                                {editingState?.id === suggestion.id && editingState.field === 'targetAccount' ? (
                                    <input
                                        autoFocus
                                        className="w-full text-xs border border-blue-500 rounded px-1 py-0.5"
                                        value={editingState.value}
                                        onChange={handleEditChange}
                                        onBlur={() => handleEditSave(suggestion.id, 'targetAccount')}
                                        onKeyDown={(e) => handleKeyDown(e, suggestion.id, 'targetAccount')}
                                    />
                                ) : (
                                    <span className={suggestion.editedFields?.includes('targetAccount') ? "text-blue-600 font-semibold" : ""}>
                                        {suggestion.targetAccount}
                                        {suggestion.editedFields?.includes('targetAccount') && <span className="ml-0.5 text-[8px] align-top text-blue-500">●</span>}
                                    </span>
                                )}
                            </td>
                            
                            {/* Notes */}
                            <td 
                                className="px-4 py-3 text-xs cursor-pointer hover:bg-slate-100"
                                onDoubleClick={() => handleEditClick(suggestion.id, 'notes', suggestion.notes ? suggestion.notes.join(', ') : '')}
                            >
                                {editingState?.id === suggestion.id && editingState.field === 'notes' ? (
                                    <input
                                        autoFocus
                                        className="w-full text-xs border border-blue-500 rounded px-1 py-0.5"
                                        value={editingState.value}
                                        onChange={handleEditChange}
                                        onBlur={() => handleEditSave(suggestion.id, 'notes')}
                                        onKeyDown={(e) => handleKeyDown(e, suggestion.id, 'notes')}
                                    />
                                ) : (
                                    suggestion.notes && suggestion.notes.length > 0 ? (
                                        <div className="flex gap-1 flex-wrap">
                                            {suggestion.notes.map((n: number) => (
                                                <span key={n} className="bg-slate-100 text-slate-500 px-1.5 rounded border border-slate-200 text-[10px]">{n}</span>
                                            ))}
                                        </div>
                                    ) : <span className="text-slate-300">-</span>
                                )}
                            </td>

                            {/* Q1-Q4 Values */}
                            {(suggestion.periodValues || [0,0,0,0]).map((val, pIdx) => (
                                <td 
                                    key={pIdx}
                                    className="px-4 py-3 text-right font-mono text-xs text-slate-900 cursor-pointer hover:bg-slate-100"
                                    onDoubleClick={() => handleEditClick(suggestion.id, `periodValue-${pIdx}`, val)}
                                >
                                    {editingState?.id === suggestion.id && editingState.field === `periodValue-${pIdx}` ? (
                                        <input
                                            autoFocus
                                            className="w-full text-right text-xs border border-blue-500 rounded px-1 py-0.5"
                                            value={editingState.value}
                                            onChange={handleEditChange}
                                            onBlur={() => handleEditSave(suggestion.id, `periodValue-${pIdx}`)}
                                            onKeyDown={(e) => handleKeyDown(e, suggestion.id, `periodValue-${pIdx}`)}
                                        />
                                    ) : (
                                        <span>{val.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
                                    )}
                                </td>
                            ))}

                            <td className="px-4 py-3 text-center">
                                <Badge 
                                    variant={suggestion.confidence > 90 ? 'success' : suggestion.confidence > 70 ? 'warning' : 'neutral'}
                                    className="scale-90"
                                >
                                    {suggestion.confidence}%
                                </Badge>
                            </td>
                            <td className="px-4 py-3 text-center">
                                <div className="flex justify-center gap-1">
                                    <button onClick={() => onReject(suggestion.id)} className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors" title="Reject"><X className="h-3 w-3" /></button>
                                    <button onClick={() => onAccept(suggestion.id)} className="p-1 hover:bg-green-50 text-slate-400 hover:text-green-600 rounded transition-colors" title="Accept"><Check className="h-3 w-3" /></button>
                                </div>
                            </td>
                        </tr>
                    );
                    })}
                </tbody>
            </table>
        </div>
    </div>
  );

  return (
    <div className={containerClasses} style={drawerStyle}>
      {/* Drag Handle (Only for drawer mode) */}
      {mode === 'drawer' && (
          <div 
            className="absolute top-0 left-0 right-0 h-2 cursor-row-resize hover:bg-slate-50 z-50 flex justify-center items-start group"
            onMouseDown={handleResizeStart}
          >
              <div className="w-16 h-1 mt-1 rounded-full bg-slate-200 group-hover:bg-slate-300 transition-colors" />
          </div>
      )}

      {/* Header */}
      <div 
        className="h-10 border-b border-t border-slate-200 bg-white flex items-center justify-between px-4 shrink-0 cursor-pointer hover:bg-slate-50"
        onClick={mode === 'drawer' ? onToggle : undefined}
      >
        <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-600" />
            <span className="text-sm font-medium text-slate-700">AI Mapping Suggestions</span>
            {suggestions.length > 0 && <Badge variant="warning" className="ml-2">{suggestions.length} Pending</Badge>}
        </div>

        <div className="flex items-center gap-3">
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                <button
                    onClick={(e) => { e.stopPropagation(); setActiveView('table'); }}
                    className={`px-2 py-0.5 text-xs font-medium rounded-md transition-all ${activeView === 'table' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Table
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); setActiveView('chat'); }}
                    className={`px-2 py-0.5 text-xs font-medium rounded-md transition-all flex items-center gap-1.5 ${activeView === 'chat' ? 'bg-indigo-600 text-white shadow-sm' : 'text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50'}`}
                >
                    <Sparkles className="w-3 h-3" />
                    Ask AI Assistant
                </button>
            </div>
            <div className="w-px h-4 bg-slate-200 mx-1"></div>
            <button 
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded transition-colors"
                onClick={(e) => {
                    if (mode === 'embedded') {
                        e.stopPropagation();
                        onToggle();
                    }
                }}
            >
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </button>
        </div>
      </div>

      {isOpen && (
        <div className={`overflow-y-auto ${mode === 'drawer' ? 'h-64 p-4 bg-slate-50/50' : 'flex-1'} flex flex-col`}>
             {activeView === 'chat' ? (
                 <AgenticChat onSuggestionGenerated={(s) => {
                     if (onSuggestionGenerated) onSuggestionGenerated(s);
                     setActiveView('table'); // Switch back to table to view result
                 }} />
             ) : (
                 view === 'grid' ? renderGridView() : renderTableView()
             )}
        </div>
      )}
    </div>
  );
}