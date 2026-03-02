import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle,
  AlertTriangle,
  ArrowUpDown
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/Table';
import { companies } from '../utils/mockData';

import { Layout } from '../components/Layout';

export function Dashboard() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="p-8 max-w-[1400px] mx-auto space-y-8">
        {/* Header - now handled by Sidebar/Layout, but we might want a page title if not present. 
            The global header "Financial Spreading" is kind of redundant with sidebar.
            The user profile is in the sidebar now.
            I will keep the dashboard header.
         */}

        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4">
          <h2 className="text-xl font-semibold text-slate-900">
            Portfolio Dashboard
          </h2>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={() => navigate('/upload')}>
              <Upload className="mr-2 h-4 w-4" />
              Upload Documents
            </Button>
            <Button variant="primary" onClick={() => navigate('/companies/new')}>
              <Plus className="mr-2 h-4 w-4" />
              New Company
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                    placeholder="Search by company name..."
                    className="pl-9 border-slate-200"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="text-slate-600">
                        All Sectors <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                    <Button variant="outline" className="text-slate-600">
                        All Risk Levels <ArrowUpDown className="ml-2 h-3 w-3" />
                    </Button>
                    <Button variant="outline" className="text-slate-600">
                        <Filter className="mr-2 h-4 w-4" />
                        More Filters
                    </Button>
                </div>
            </div>
        </div>

        {/* Table View */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-100/50">
              <TableRow>
                <TableHead className="w-[30px]">
                    <input type="checkbox" className="rounded border-slate-300" />
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                    <div className="flex items-center cursor-pointer">
                        Company <ArrowUpRight className="ml-1 h-3 w-3" />
                    </div>
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                    <div className="flex items-center cursor-pointer">
                        Sector <ArrowUpDown className="ml-1 h-3 w-3 text-slate-400" />
                    </div>
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                    <div className="flex items-center cursor-pointer">
                        Revenue <ArrowUpDown className="ml-1 h-3 w-3 text-slate-400" />
                    </div>
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                    <div className="flex items-center cursor-pointer">
                        YoY % <ArrowUpDown className="ml-1 h-3 w-3 text-slate-400" />
                    </div>
                </TableHead>
                <TableHead className="font-semibold text-slate-700">EBITDA</TableHead>
                <TableHead className="font-semibold text-slate-700">
                    <div className="flex items-center cursor-pointer">
                        Leverage <ArrowUpDown className="ml-1 h-3 w-3 text-slate-400" />
                    </div>
                </TableHead>
                <TableHead className="font-semibold text-slate-700">
                    <div className="flex items-center cursor-pointer">
                        Liquidity <ArrowUpDown className="ml-1 h-3 w-3 text-slate-400" />
                    </div>
                </TableHead>
                <TableHead className="font-semibold text-slate-700">Status</TableHead>
                <TableHead className="font-semibold text-slate-700">Risk</TableHead>
                <TableHead className="font-semibold text-slate-700">Analyst</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCompanies.map((company) => (
                <TableRow key={company.id} className="cursor-pointer hover:bg-slate-50" onClick={() => navigate(`/company-results/${company.id}`)}>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" className="rounded border-slate-300" />
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">
                    {company.name}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">
                        {company.industry}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium">{company.revenue}</TableCell>
                  <TableCell>
                    <div className={`flex items-center text-sm ${company.yoyGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {company.yoyGrowth >= 0 ? (
                            <ArrowUpRight className="mr-1 h-3 w-3" />
                        ) : (
                            <ArrowDownRight className="mr-1 h-3 w-3" />
                        )}
                        {Math.abs(company.yoyGrowth)}%
                    </div>
                  </TableCell>
                  <TableCell>{company.ebitda}</TableCell>
                  <TableCell className={parseFloat(company.leverage) > 4 ? 'text-red-600 font-medium' : ''}>
                      {company.leverage}
                  </TableCell>
                  <TableCell className={company.liquidity < 1 ? 'text-red-600 font-medium' : ''}>
                      {company.liquidity.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {company.status === 'active' ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                        <div className="flex items-center text-amber-600">
                            <AlertTriangle className="h-4 w-4 mr-1" />
                            <span className="text-xs font-medium">2</span>
                        </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={company.risk === 'LOW' ? 'success' : company.risk === 'HIGH' ? 'error' : 'warning'}>
                        {company.risk}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">
                      {company.analyst}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4 text-slate-400" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}