import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  Info,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Download,
  ChevronDown,
  Settings,
  MessageSquare,
  MoreVertical
} from 'lucide-react';
import { SpreadingTable, SpreadingRowItem } from '../components/SpreadingTable';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { DocumentConfigurationModal } from '../components/DocumentConfigurationModal';
import { ReviewComment } from '../types';
import { mockSpreadingData, mockReviewComments } from '../utils/mockData';
import pdfPreviewImage from '../images/2024-balance-sheet.png';

// SpreadingItem removed - using SpreadingRowItem from SpreadingTable
// ReviewComment imported from types, local definition removed


export function ReviewMode() {
  const navigate = useNavigate();
  const [pdfZoom, setPdfZoom] = useState(100);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [config, setConfig] = useState({
    gaap: 'US GAAP',
    currency: 'USD ($)',
    scale: 'Millions (000,000)',
    consolidation: 'Consolidated'
  });

  // Reuse mock data structure for consistency
  const [spreadingData, setSpreadingData] = useState<SpreadingRowItem[]>(() =>
    mockSpreadingData
  );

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

  /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
  const [comments, setComments] = useState<ReviewComment[]>(mockReviewComments);

  const [newComment, setNewComment] = useState('');

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    
    const comment: ReviewComment = {
      id: `c${Date.now()}`,
      user: 'Current User',
      role: 'Maker',
      avatar: 'CU',
      time: 'Just now',
      text: newComment
    };
    
    setComments([...comments, comment]);
    setNewComment('');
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
                 <h1 className="text-sm font-bold text-slate-900">FY 2023 Annual Report</h1>
                  <Badge variant="neutral" className="bg-slate-100 text-slate-600 text-xs py-0 h-5">US GAAP</Badge>
                  <Badge variant="neutral" className="bg-slate-100 text-slate-600 text-xs py-0 h-5">Consolidated</Badge>
                  <Badge variant="neutral" className="bg-slate-100 text-slate-600 text-xs py-0 h-5">2023</Badge>
                  <span className="text-xs text-slate-400">Saved 12:52:36 PM</span>
               </div>
            </div>
         </div>
         <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm" className="bg-slate-500 text-white hover:bg-slate-600 border-none">
                Request Changes
            </Button>
             <Button 
                variant="primary" 
                size="sm" 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => navigate('/company-results/comp-1')}
             >
                <CheckCircle className="mr-2 h-4 w-4" />
                Approve Analysis
            </Button>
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
             <div className="flex-1 overflow-auto p-8 flex justify-center bg-slate-200/50">
                  <div className="bg-white shadow-lg w-full max-w-[800px] min-h-[1000px] border border-slate-200 relative">
                      <img src={pdfPreviewImage} alt="Financial Statements 2024" className="w-full h-auto" />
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
                     <SpreadingTable data={spreadingData} onToggleExpand={handleToggleExpand} />
                 </div>
             </div>

             {/* Pane 3: Bottom Right (Review Comments) */}
             <div className="h-[45%] flex flex-col bg-slate-50">
                 <div className="h-10 border-b border-t border-slate-200 bg-white flex items-center justify-between px-4 shrink-0">
                     <div className="flex items-center gap-2">
                         <span className="text-sm font-semibold text-slate-800">Review Comments</span>
                         <Badge variant="neutral" className="bg-slate-100 text-slate-600 border-none ml-2">{comments.length}</Badge>
                     </div>
                 </div>
                 
                 <div className="flex-1 overflow-auto p-4 space-y-4">
                    {comments.map((comment) => (
                        <div key={comment.id} className="bg-white p-4 rounded border border-slate-200 shadow-sm">
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                                        {comment.avatar}
                                    </div>
                                    <span className="text-xs text-slate-500">{comment.user} ({comment.role})</span>
                                    <span className="text-xs text-slate-400">{comment.time}</span>
                                </div>
                                <button className="text-slate-400 hover:text-slate-600"><MoreVertical className="h-4 w-4" /></button>
                            </div>
                            
                            {comment.taggedElement && (
                                <div className="flex gap-2 mb-2">
                                     <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-800">
                                         {comment.taggedElement.label}
                                     </span>
                                     <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-500">
                                        {comment.taggedElement.type}
                                     </span>
                                </div>
                            )}

                            <p className="text-sm text-slate-700">{comment.text}</p>
                        </div>
                    ))}
                 </div>
                 
                 {/* Comment Input Area */}
                 <div className="p-4 border-t border-slate-200 bg-white">
                      <div className="flex gap-2">
                        <textarea 
                            className="flex-1 min-h-[20px] p-2 text-sm border border-slate-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Type your comment here..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                        />
                      </div>
                      <div className="flex justify-end mt-2">
                          <Button 
                            variant="primary" 
                            size="sm"
                            disabled={!newComment.trim()}
                            onClick={handleAddComment}
                          >
                              <MessageSquare className="mr-2 h-3 w-3" />
                              Post Comment
                          </Button>
                      </div>
                 </div>
             </div>
         </div>
      </div>

      <DocumentConfigurationModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        config={config}
        onConfigChange={setConfig}
        onSave={() => setIsConfigOpen(false)}
      />
    </div>
  );
}