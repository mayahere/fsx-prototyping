import React, { useState } from 'react';
import { Settings, AlertTriangle, Check } from 'lucide-react';
import { AnalysisContext } from '../types';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Select } from './ui/Select';
interface ContextBarProps {
  context: AnalysisContext;
  onUpdateContext: (newContext: AnalysisContext) => void;
}
export function ContextBar({ context, onUpdateContext }: ContextBarProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tempContext, setTempContext] = useState<AnalysisContext>(context);
  const [hasWarning, setHasWarning] = useState(false);
  const handleSave = () => {
    onUpdateContext(tempContext);
    setIsModalOpen(false);
    // Simulate checking logic
    if (tempContext.currency !== context.currency) {

      // Just a mock effect to show we can react to changes
    }};
  const handleChange = (field: keyof AnalysisContext, value: string) => {
    setTempContext((prev) => ({
      ...prev,
      [field]: value
    }));
    // Mock warning logic
    if (field === 'gaapStandard' && value !== context.gaapStandard) {
      setHasWarning(true);
    } else {
      setHasWarning(false);
    }
  };
  return (
    <>
      <div className="h-12 bg-slate-900 text-slate-300 flex items-center justify-between px-4 text-sm border-b border-slate-800 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium uppercase text-xs tracking-wider">
              Standard
            </span>
            <span className="text-white font-medium">
              {context.gaapStandard}
            </span>
          </div>
          <div className="w-px h-4 bg-slate-700" />
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium uppercase text-xs tracking-wider">
              Currency
            </span>
            <span className="text-white font-medium">{context.currency}</span>
          </div>
          <div className="w-px h-4 bg-slate-700" />
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium uppercase text-xs tracking-wider">
              Scale
            </span>
            <span className="text-white font-medium">{context.unitScale}</span>
          </div>
          <div className="w-px h-4 bg-slate-700" />
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium uppercase text-xs tracking-wider">
              View
            </span>
            <span className="text-white font-medium">
              {context.consolidation}
            </span>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center space-x-2 px-3 py-1.5 rounded hover:bg-slate-800 transition-colors text-slate-400 hover:text-white">

          <Settings className="h-4 w-4" />
          <span>Configure Context</span>
        </button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Analysis Context Configuration"
        footer={
        <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Apply Changes</Button>
          </>
        }>

        <div className="space-y-6">
          {hasWarning &&
          <div className="bg-amber-50 border border-amber-200 rounded-md p-4 flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-amber-800">
                  Context Mismatch Warning
                </h4>
                <p className="text-sm text-amber-700 mt-1">
                  Changing the GAAP standard mid-analysis may require re-mapping
                  of existing accounts.
                </p>
              </div>
            </div>
          }

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="GAAP Standard"
              value={tempContext.gaapStandard}
              onChange={(e) => handleChange('gaapStandard', e.target.value)}
              options={[
              {
                value: 'US GAAP',
                label: 'US GAAP'
              },
              {
                value: 'IFRS',
                label: 'IFRS'
              },
              {
                value: 'Local GAAP',
                label: 'Local GAAP'
              }]
              } />

            <Select
              label="Currency"
              value={tempContext.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
              options={[
              {
                value: 'USD',
                label: 'USD ($)'
              },
              {
                value: 'EUR',
                label: 'EUR (€)'
              },
              {
                value: 'GBP',
                label: 'GBP (£)'
              },
              {
                value: 'JPY',
                label: 'JPY (¥)'
              }]
              } />

            <Select
              label="Unit Scale"
              value={tempContext.unitScale}
              onChange={(e) => handleChange('unitScale', e.target.value)}
              options={[
              {
                value: 'Thousands',
                label: 'Thousands (000)'
              },
              {
                value: 'Millions',
                label: 'Millions (000,000)'
              },
              {
                value: 'Billions',
                label: 'Billions (000,000,000)'
              }]
              } />

            <Select
              label="Consolidation"
              value={tempContext.consolidation}
              onChange={(e) => handleChange('consolidation', e.target.value)}
              options={[
              {
                value: 'Consolidated',
                label: 'Consolidated'
              },
              {
                value: 'Unconsolidated',
                label: 'Unconsolidated'
              }]
              } />

          </div>
        </div>
      </Modal>
    </>);

}