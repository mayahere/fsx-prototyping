import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { companies } from '../utils/mockData';
import { Company } from '../types';

export function NewCompany() {
  const navigate = useNavigate();
  const [showUpload, setShowUpload] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  // Form State
  const [companyName, setCompanyName] = useState('');
  const [sector, setSector] = useState('finance');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    // Handle file drop here if needed
  };

  const handleCreate = () => {
    if (!companyName || !sector) {
      alert('Please fill in all required fields');
      return;
    }

    const newCompany: Company = {
      id: `comp-${Date.now()}`,
      name: companyName,
      industry: sector === 'tech' ? 'Technology' : sector === 'retail' ? 'Retail' : 'Financial Services',
      revenue: '$0M', // Placeholder
      yoyGrowth: 0,
      ebitda: '$0M',
      leverage: '0.00x',
      liquidity: 0.00,
      status: 'active',
      risk: 'LOW',
      analyst: 'Current User', // Placeholder
      documents: []
    };

    // Update in-memory mock data
    companies.push(newCompany);

    // Persist to localStorage
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('fsx_companies', JSON.stringify(companies));
    }

    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Add New Company Portfolio
          </h1>
          <p className="text-slate-500 mt-2 text-lg">
            Upload company portfolios for new analysis
          </p>
        </div>

        <div className="bg-white rounded-lg p-8 shadow-sm border border-slate-200 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-base font-semibold text-slate-700">Company Name</label>
                    <Input 
                        placeholder="Enter company name" 
                        className="h-10 text-lg" 
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-base font-semibold text-slate-700">Sector</label>
                    <Select
                        label=""
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        options={[
                            { value: 'tech', label: 'Technology' },
                            { value: 'retail', label: 'Retail' },
                            { value: 'finance', label: 'Financial Services' }
                        ]}
                    />
                </div>
            </div>

            <div className="flex items-center space-x-3">
                <input
                    type="checkbox"
                    id="upload-toggle"
                    className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    checked={showUpload}
                    onChange={(e) => setShowUpload(e.target.checked)}
                />
                <label htmlFor="upload-toggle" className="text-lg text-slate-700 select-none cursor-pointer">
                    Upload multiple portfolios
                </label>
            </div>

            {showUpload && (
                <div
                    className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                        isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-slate-400'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                >
                    <div className="flex flex-col items-center justify-center space-y-4">
                        <Upload className="h-12 w-12 text-slate-400" />
                        <h3 className="text-xl font-semibold text-slate-900">
                            Drop files here or click to upload
                        </h3>
                        <p className="text-slate-500">
                            Upload Multiple Company Portfolios
                        </p>
                    </div>
                </div>
            )}
        </div>

        <div className="flex justify-end pt-4">
            <Button size="lg" className="px-8 h-12 text-base" onClick={handleCreate}>
                Create Portfolios
            </Button>
        </div>
      </div>
    </div>
  );
}
