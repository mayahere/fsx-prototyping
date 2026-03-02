import { useState } from 'react';
import { Settings, Search, Plus, Edit2, Trash2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Badge } from './ui/Badge';
import { Card, CardContent } from './ui/Card';
import { spreadingRules } from '../utils/mockData';
export function SpreadingRulesPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const filteredRules = spreadingRules.filter(
    (rule) =>
    rule.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rule.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    rule.targetAccount.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <Settings className="mr-2 h-4 w-4" />
        Spreading Rules
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Spreading Rules Configuration"
        maxWidth="xl"
        footer={
        <>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Close
            </Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add New Rule
            </Button>
          </>
        }>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Pre-defined rules help AI automatically map source line items to
              SMBC accounts.
            </p>
            <Badge variant="neutral">{spreadingRules.length} Rules</Badge>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search rules by name, account, or pattern..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9" />

          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {filteredRules.map((rule) =>
            <Card key={rule.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 mb-1">
                        {rule.name}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {rule.description}
                      </p>
                    </div>
                    <div className="flex space-x-1 ml-4">
                      <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                        Target Account
                      </p>
                      <p className="text-sm font-medium text-blue-700">
                        {rule.targetAccount}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                        GAAP Standard
                      </p>
                      <Badge variant="outline">{rule.gaapStandard}</Badge>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                      Pattern
                    </p>
                    <code className="text-xs bg-slate-100 px-2 py-1 rounded font-mono text-slate-700 block">
                      {rule.sourcePattern}
                    </code>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500">
                        Confidence Threshold
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {rule.confidenceThreshold}%
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {rule.examples.slice(0, 2).map((example, idx) =>
                    <Badge key={idx} variant="neutral" className="text-xs">
                          {example}
                        </Badge>
                    )}
                      {rule.examples.length > 2 &&
                    <Badge variant="neutral" className="text-xs">
                          +{rule.examples.length - 2} more
                        </Badge>
                    }
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </Modal>
    </>);

}