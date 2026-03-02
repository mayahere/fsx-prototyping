import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { Modal } from './ui/Modal';

interface DocumentConfigurationModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: {
    gaap: string;
    currency: string;
    scale: string;
    consolidation: string;
  };
  onConfigChange: (newConfig: any) => void;
  onSave: () => void;
}

export function DocumentConfigurationModal({
  isOpen,
  onClose,
  config,
  onConfigChange,
  onSave
}: DocumentConfigurationModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configure Document Information"
      maxWidth="lg"
      footer={
        <Button onClick={onSave} variant="primary">
          Save Information
        </Button>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">GAAP Standard</label>
          <Select
            value={config.gaap}
            onChange={(e) => onConfigChange({ ...config, gaap: e.target.value })}
            options={[
              { value: 'US GAAP', label: 'US GAAP' },
              { value: 'IFRS', label: 'IFRS' },
              { value: 'Local GAAP', label: 'Local GAAP' }
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Currency</label>
          <Select
            value={config.currency}
            onChange={(e) => onConfigChange({ ...config, currency: e.target.value })}
            options={[
              { value: 'USD ($)', label: 'USD ($)' },
              { value: 'EUR (€)', label: 'EUR (€)' },
              { value: 'GBP (£)', label: 'GBP (£)' }
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Unit Scale</label>
          <Select
            value={config.scale}
            onChange={(e) => onConfigChange({ ...config, scale: e.target.value })}
            options={[
              { value: 'Millions (000,000)', label: 'Millions (000,000)' },
              { value: 'Thousands (000)', label: 'Thousands (000)' },
              { value: 'Actuals', label: 'Actuals' }
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-slate-700">Consolidation</label>
          <Select
            value={config.consolidation}
            onChange={(e) => onConfigChange({ ...config, consolidation: e.target.value })}
            options={[
              { value: 'Consolidated', label: 'Consolidated' },
              { value: 'Unconsolidated', label: 'Unconsolidated' }
            ]}
          />
        </div>
      </div>
    </Modal>
  );
}
