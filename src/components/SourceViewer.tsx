import React from 'react';
import { FileText, ZoomIn, ZoomOut, Download } from 'lucide-react';
export function SourceViewer() {
  return (
    <div className="h-full flex flex-col bg-slate-50 border-r border-slate-200">
      {/* Toolbar */}
      <div className="h-10 border-b border-slate-200 bg-white flex items-center justify-between px-3">
        <div className="flex items-center space-x-2 text-sm font-medium text-slate-700">
          <FileText className="h-4 w-4 text-blue-600" />
          <span className="truncate max-w-[150px]">Q4_2023_Financials.pdf</span>
        </div>
        <div className="flex items-center space-x-1">
          <button className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded">
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs text-slate-500 w-10 text-center">100%</span>
          <button className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded">
            <ZoomIn className="h-4 w-4" />
          </button>
          <div className="w-px h-4 bg-slate-200 mx-1" />
          <button className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded">
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Document Placeholder */}
      <div className="flex-1 overflow-auto p-8 flex items-center justify-center">
        <div className="w-full max-w-[500px] aspect-[1/1.4] bg-white shadow-lg border border-slate-200 p-8 relative">
          {/* Fake Document Content */}
          <div className="space-y-4 opacity-30 pointer-events-none select-none">
            <div className="h-8 bg-slate-900 w-1/2 mb-8" />
            <div className="h-4 bg-slate-400 w-full" />
            <div className="h-4 bg-slate-400 w-full" />
            <div className="h-4 bg-slate-400 w-3/4" />

            <div className="grid grid-cols-4 gap-4 mt-12">
              <div className="h-4 bg-slate-300 col-span-2" />
              <div className="h-4 bg-slate-300" />
              <div className="h-4 bg-slate-300" />

              <div className="h-4 bg-slate-200 col-span-2" />
              <div className="h-4 bg-slate-200" />
              <div className="h-4 bg-slate-200" />

              <div className="h-4 bg-slate-200 col-span-2" />
              <div className="h-4 bg-slate-200" />
              <div className="h-4 bg-slate-200" />
            </div>
          </div>

          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-slate-400 font-medium">Document Preview</p>
              <p className="text-slate-300 text-sm">Page 1 of 14</p>
            </div>
          </div>
        </div>
      </div>
    </div>);

}