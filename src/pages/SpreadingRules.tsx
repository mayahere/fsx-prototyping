import { useState } from 'react';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import {
  Search,
  Plus,
  Upload,
  Filter,
  MoreHorizontal
} from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';

import { spreadingRules } from '../utils/mockData';

export function SpreadingRules() {
  const [searchTerm, setSearchTerm] = useState('');
  const [gaapFilter, setGaapFilter] = useState('GAAP Standard');
  const [scopeFilter, setScopeFilter] = useState('Scope');

  const filteredRules = spreadingRules.filter(rule => {
    const matchesSearch = 
      rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.targetAccount.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.sourcePattern.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesGaap = gaapFilter === 'GAAP Standard' || rule.gaapStandard === 'All' || rule.gaapStandard === gaapFilter;
    
    // Map 'Scope' to 'All' for logic simplification, or just check if it matches specific categories
    const matchesScope = scopeFilter === 'Scope' || rule.category === scopeFilter;

    return matchesSearch && matchesGaap && matchesScope;
  });

  return (
    <Layout>
      <div className="p-8 max-w-[1400px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Spreading Rules Configuration</h1>
            <p className="text-slate-500 mt-1">Pre-defined rules help AI automatically map source line items to accounts.</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline">
              <Upload className="mr-2 h-4 w-4" />
              Upload
            </Button>
            <Button variant="outline">
              <Plus className="mr-2 h-4 w-4" />
              Add Rule
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search rules by name, account, or pattern..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
             <Select
                className="w-40"
                options={[
                    { value: 'GAAP Standard', label: 'GAAP Standard' },
                    { value: 'US GAAP', label: 'US GAAP' },
                    { value: 'IFRS', label: 'IFRS' }
                ]}
                value={gaapFilter}
                onChange={(e) => setGaapFilter(e.target.value)}
             />
             <Select
                className="w-40"
                options={[
                    { value: 'Scope', label: 'All Scopes' },
                    { value: 'Profit and Loss', label: 'Profit and Loss' },
                    { value: 'Balance Sheet', label: 'Balance Sheet' }
                ]}
                value={scopeFilter}
                onChange={(e) => setScopeFilter(e.target.value)}
             />
             <Button variant="outline">
                <Filter className="mr-2 h-4 w-4" />
                More Filters
             </Button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <Table>
                <TableHeader className="bg-slate-100/50">
                    <TableRow>
                        <TableHead className="w-[30px]">
                            <input type="checkbox" className="rounded border-slate-300" />
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700">Account Items</TableHead>
                        <TableHead className="font-semibold text-slate-700 text-center">Category</TableHead>
                        <TableHead className="font-semibold text-slate-700">Description</TableHead>
                        <TableHead className="font-semibold text-slate-700">Pattern</TableHead>
                        <TableHead></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredRules.length > 0 ? (
                        filteredRules.map((rule) => (
                        <TableRow key={rule.id} className="hover:bg-slate-50">
                             <TableCell>
                                <input type="checkbox" className="rounded border-slate-300" />
                            </TableCell>
                            <TableCell className="font-medium text-slate-900">{rule.targetAccount}</TableCell>
                            <TableCell className="text-center">
                                <Badge variant="neutral" className="bg-white border border-slate-200 text-slate-600 font-normal">
                                    {rule.category || 'General'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-slate-600 max-w-xs truncate" title={rule.description}>
                                {rule.description}
                            </TableCell>
                            <TableCell className="text-slate-600 max-w-xs truncate" title={rule.sourcePattern}>
                                {rule.sourcePattern}
                            </TableCell>
                            <TableCell>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4 text-slate-400" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                No rules found matching your filters.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
      </div>
    </Layout>
  );
}
