import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Share2,
  CheckCircle,
  Info,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Download,
  ChevronDown,
  Settings
} from 'lucide-react';
import { SuggestionPanel } from '../components/SuggestionPanel';
import { SpreadingTable, SpreadingRowItem, PdfLocation } from '../components/SpreadingTable';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { DocumentConfigurationModal } from '../components/DocumentConfigurationModal';
import { mockSuggestions, mockSpreadingData } from '../utils/mockData';
import { AiSuggestion } from '../types'; 
import pdfPreviewImage from '../images/2024-balance-sheet.png';

// SuggestionItem removed, using AiSuggestion

interface SpreadingInterfaceProps {
  mode?: 'mapping' | 'spreading';
}

export function SpreadingInterface({ mode = 'spreading' }: SpreadingInterfaceProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pdfZoom, setPdfZoom] = useState(100);

  // Mock Spreading Data - Initialized from mockSpreadingData
  // Values are pre-populated
  const [spreadingData, setSpreadingData] = useState<SpreadingRowItem[]>(() => 
    mockSpreadingData
  );

  // Mock Suggestions Data
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>(() => 
    mockSuggestions
  );

  const [activeHighlight, setActiveHighlight] = useState<{ lineId: string; location: PdfLocation } | null>(null);
  const pdfScrollRef = useRef<HTMLDivElement>(null);

  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [balanceStatus, setBalanceStatus] = useState<'matched' | 'unmatched'>('unmatched');

  const [showSuggestions, setShowSuggestions] = useState(true);

  const [config, setConfig] = useState({
    year: "2023",
    gaap: 'US GAAP',
    currency: 'USD ($)',
    scale: 'Millions (000,000)',
    consolidation: 'Consolidated'
  });

  const handleAiSuggestion = (newSuggestion: AiSuggestion) => {
      setSuggestions(prev => [newSuggestion, ...prev]);
      if (!showSuggestions) setShowSuggestions(true);
  };

  // Balance Check Logic
  useEffect(() => {
    if (!spreadingData) return;

    const findItem = (items: SpreadingRowItem[], target: string): SpreadingRowItem | undefined => {
        for (const item of items) {
            if (item.account === target || item.account.includes(target)) return item;
            if (item.subRows) {
                const found = findItem(item.subRows, target);
                if (found) return found;
            }
        }
        return undefined;
    };

    const assets = findItem(spreadingData, 'Total Assets');
    const liabEquity = findItem(spreadingData, 'Total Liabilities & Equity');

    if (assets && liabEquity) {
        // Using a small tolerance for floating point comparisons
        const isMatch = assets.periodValues.every((val, idx) => Math.abs(val - liabEquity.periodValues[idx]) < 0.1);
        setBalanceStatus(isMatch ? 'matched' : 'unmatched');
    } else {
        setBalanceStatus('unmatched'); // If key items are not found, it's unbalanced
    }
  }, [spreadingData]);

  const handleToggleExpand = (id: string) => {
      const toggleRecursive = (items: SpreadingRowItem[]): SpreadingRowItem[] => {
          return items.map(item => {
              if (item.id === id) {
                  return { ...item, isExpanded: !item.isExpanded };
              }
              if (item.subRows) {
                  return { ...item, subRows: toggleRecursive(item.subRows) };
              }
              return item;
          });
      };

      setSpreadingData(prev => toggleRecursive(prev));
  };

  const handleAcceptSuggestion = (suggestion: AiSuggestion) => {
    // 1. Update Spreading Data
    const updateRecursive = (items: SpreadingRowItem[]): SpreadingRowItem[] => {
        return items.map(row => {
            // Check if this row is the target
            if (row.account === suggestion.targetAccount) {
                 // Add new source line
                const newSourceLine = {
                    id: suggestion.id,
                    description: suggestion.sourceLine,
                    periodValues: suggestion.periodValues || [0, 0, 0, 0], // Use periodValues
                    match: suggestion.confidence,
                    notes: suggestion.notes // Store notes
                };
                const updatedSourceLines = [...(row.sourceLines || []), newSourceLine];
                
                // Recalculate totals
                const newPeriodValues = [0, 0, 0, 0].map((_, idx) => 
                    updatedSourceLines.reduce((sum, line) => sum + (line.periodValues?.[idx] || 0), 0)
                );
                
                return { 
                    ...row, 
                    periodValues: newPeriodValues,
                    sourceLines: updatedSourceLines,
                    isExpanded: true // Auto-expand when adding a line
                };
            }
            
            // If not target, but has subRows, check children
            if (row.subRows) {
                const updatedSubRows = updateRecursive(row.subRows);
                
                // Recalculate totals from subRows (Bubble up)
                // If a row has both sourceLines and subRows, this logic prioritizes subRows sum.
                // In standard use, nodes are either groups (subRows) or leaves (sourceLines).
                const newPeriodValues = [0, 0, 0, 0].map((_, idx) => 
                     updatedSubRows.reduce((sum, sub) => sum + (sub.periodValues?.[idx] || 0), 0)
                );

                return {
                    ...row,
                    subRows: updatedSubRows,
                    periodValues: newPeriodValues
                };
            }

            return row;
        });
    };

    setSpreadingData(prev => updateRecursive(prev));

    // 2. Remove from suggestions
    setSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
  };

  const handleRejectSuggestion = (id: string) => {
     setSuggestions(prev => prev.filter(s => s.id !== id));
  };

  const handleSaveConfig = () => {
    setIsConfigOpen(false);
  };

  const handleTraceClick = (lineId: string, location: PdfLocation) => {
    setActiveHighlight(prev => prev?.lineId === lineId ? null : { lineId, location });
    // Scroll the PDF pane so the highlighted row is roughly centred vertically
    const scrollEl = pdfScrollRef.current;
    if (!scrollEl) return;
    const img = scrollEl.querySelector('img');
    if (!img) return;
    const target = (location.top / 100) * img.offsetHeight - scrollEl.clientHeight * 0.35;
    scrollEl.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
  };


  const handleUpdateSuggestion = (id: string, updates: Partial<any>) => {
      setSuggestions(prev => prev.map(s => {
          if (s.id === id) {
              const mappedUpdates = { ...updates };

              return { ...s, ...mappedUpdates };
          }
          return s;
      }));
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="h-14 border-b border-slate-200 flex items-center justify-between px-4 bg-white z-20 shrink-0">
         <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate(-1)} // Go back to results
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
               <div className="flex items-center space-x-2">
                 <h1 className="text-sm font-bold text-slate-900">
                    {mode === 'mapping' ? 'Mapping Review' : 'Financial Spreading'} - FY 2023 Annual Report
                 </h1>
                  <Badge variant="neutral" className="bg-slate-100 text-slate-600 text-xs py-0 h-5">US GAAP</Badge>
                  <Badge variant="neutral" className="bg-slate-100 text-slate-600 text-xs py-0 h-5">Consolidated</Badge>
                  <span className="text-xs text-slate-400">Saved 12:52:36 PM</span>
               </div>
            </div>
         </div>

         <div className="flex items-center space-x-3">
            <Button variant="primary" size="sm">
                <Share2 className="mr-2 h-4 w-4" />
                Share
            </Button>
            <div className="flex items-center space-x-2">
                <Select
                    className="h-[2rem] text-xs w-full sm:w-32" 
                    options={[
                        { value: '2024', label: 'FY 2024' },
                        { value: '2023', label: 'FY 2023' },
                        { value: '2022', label: 'FY 2022' }
                    ]}
                    value={config.year}
                    onChange={(e) => setConfig({...config, year: e.target.value})}
                />
            </div>
             {mode === 'mapping' && (
                <Button 
                    variant="primary"
                    size="sm" 
                    onClick={() => navigate(`/spread/${id}`)}
                >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Go to Spreading
                </Button>
             )}
             {mode === 'spreading' && (
                 <Button 
                    variant={balanceStatus === 'matched' ? 'primary' : 'outline'} 
                    className={balanceStatus !== 'matched' ? 'opacity-50 cursor-not-allowed' : ''}
                    size="sm" 
                    onClick={() => balanceStatus === 'matched' && navigate(`/review/${id}`)}
                 >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Review Mode
                </Button>
             )}
         </div>
      </header>

      {/* Main Content Area (3 Panes) */}
      <div className="flex-1 flex overflow-hidden">
         {/* Pane 1: Left (PDF Viewer) */}
         <div className="w-[45%] border-r border-slate-200 bg-slate-100 flex flex-col">
            {/* Toolbar */}
             <div className="h-10 border-b border-slate-200 bg-white flex items-center justify-between px-4">
                 <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium text-blue-600 flex items-center">
                        <Info className="h-4 w-4 mr-1.5" />
                        FY_2023_Financials.pdf
                    </span>
                 </div>
                 <div className="flex items-center space-x-2 text-slate-500">
                    <button onClick={() => setPdfZoom(z => Math.max(z - 10, 50))} className="p-1 hover:bg-slate-100 rounded"><ZoomOut className="h-4 w-4" /></button>
                    <span className="text-xs w-12 text-center">{pdfZoom}%</span>
                    <button onClick={() => setPdfZoom(z => Math.min(z + 10, 200))} className="p-1 hover:bg-slate-100 rounded"><ZoomIn className="h-4 w-4" /></button>
                     <div className="h-4 w-px bg-slate-200 mx-1"></div>
                    <button className="p-1 hover:bg-slate-100 rounded"><Download className="h-4 w-4" /></button>
                    <button className="p-1 hover:bg-slate-100 rounded"><Maximize2 className="h-4 w-4" /></button>
                 </div>
             </div>
             {/* PDF Mock Content */}
             <div ref={pdfScrollRef} className="flex-1 overflow-auto p-8 flex justify-center bg-slate-200/50">
                  <div className="bg-white shadow-lg w-full max-w-[800px] min-h-[1000px] border border-slate-200 relative">
                      <img src={pdfPreviewImage} alt="Financial Statements 2024" className="w-full h-auto" />
                      {/* Traceability highlight overlay */}
                      {activeHighlight && (
                          <div
                              key={activeHighlight.lineId}
                              className="absolute pointer-events-none animate-pulse"
                              style={{
                                  top: `${activeHighlight.location.top}%`,
                                  left: `${activeHighlight.location.left}%`,
                                  width: `${activeHighlight.location.width}%`,
                                  height: `${activeHighlight.location.height}%`,
                                  backgroundColor: 'rgba(251, 191, 36, 0.35)',
                                  border: '1.5px solid rgba(217, 119, 6, 0.7)',
                                  borderRadius: '2px',
                                  boxShadow: '0 0 0 3px rgba(251, 191, 36, 0.15)',
                              }}
                          />
                      )}
                  </div>
             </div>
         </div>

         {/* Right Section (Vertical Split) */}
         <div className="flex-1 flex flex-col min-w-0 bg-white">
             
             {/* Pane 2: Top Right (Spreading Table) */}
             <div className="flex-1 flex flex-col border-b border-slate-200 min-h-[40%]">
                 <div className="min-h-[2.5rem] border-b border-slate-200 bg-white flex flex-wrap items-center gap-3 px-3 sm:px-4 shrink-0">
                    <div className="flex items-center gap-6 whitespace-nowrap flex-1">


                        <span className="font-semibold text-slate-900 text-sm">BALANCE SHEET</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 -ml-4" />
                        
                        {/* Validation Indicator */}
                        <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${balanceStatus === 'matched' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                            {balanceStatus === 'matched' ? (
                                <>
                                    <CheckCircle className="h-3 w-3" />
                                    Account Balanced
                                </>
                            ) : (
                                <>
                                    <Info className="h-3 w-3" />
                                    Account Not Balanced
                                </>
                            )}
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 w-full md:w-auto p-1">
                        <Select
                            className="h-[2rem] text-xs w-full sm:w-32" 
                            options={[
                                { value: 'USD', label: 'USD ($)' },
                                { value: 'EUR', label: 'EUR (€)' },
                                { value: 'GBP', label: 'GBP (£)' }
                            ]}
                            value={config.currency}
                            onChange={(e) => setConfig({...config, currency: e.target.value})}
                        />
                         <Select
                            className="h-[2rem] text-xs w-full sm:w-40" 
                            options={[
                                { value: 'Millions', label: 'Millions' },
                                { value: 'Thousands', label: 'Thousands' },
                                { value: 'Actuals', label: 'Actuals' }
                            ]}
                            value={config.scale}
                            onChange={(e) => setConfig({...config, scale: e.target.value})}
                        />
                         <Button 
                            variant="outline"
                            className="h-[2rem]" 
                            onClick={() => setIsConfigOpen(true)}
                         >
                             <Settings />
                         </Button>
                    </div>
                 </div>

                 <div className="flex-1 overflow-auto">
                     <SpreadingTable
                         data={spreadingData}
                         onToggleExpand={handleToggleExpand}
                         activeHighlightId={activeHighlight?.lineId ?? null}
                         onSourceLineClick={handleTraceClick}
                     />
                 </div>
             </div>

             {/* Pane 3: Bottom Right (AI Suggestions) */}
             <SuggestionPanel
                mode="embedded"
                view="table"
                isOpen={showSuggestions}
                onToggle={() => setShowSuggestions(!showSuggestions)}
                suggestions={suggestions}
                onAccept={(id) => {
                    const item = suggestions.find(s => s.id === id);
                    if (item) handleAcceptSuggestion(item);
                }}
                onReject={handleRejectSuggestion}
                onUpdateSuggestion={handleUpdateSuggestion}
                onSuggestionGenerated={handleAiSuggestion}
                activeHighlightId={activeHighlight?.lineId ?? null}
                onSourceLineClick={handleTraceClick}
             />
         </div>
      </div>

      {/* Modals */}
      <DocumentConfigurationModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        config={config}
        onConfigChange={setConfig}
        onSave={handleSaveConfig}
      />
    </div>
  );
}