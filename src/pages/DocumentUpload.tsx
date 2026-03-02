import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  X } from
'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { DocumentUpload as DocumentUploadType } from '../types';
import { mockUploads } from '../utils/mockData';

export function DocumentUpload() {
  const navigate = useNavigate();
  const [uploads, setUploads] = useState<DocumentUploadType[]>(mockUploads);
  const [selectedCompany, setSelectedCompany] = useState('comp-1');
  const [isDragging, setIsDragging] = useState(false);
  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    const newUploads: DocumentUploadType[] = Array.from(files).map(
      (file, idx) => ({
        id: `upload-${Date.now()}-${idx}`,
        fileName: file.name,
        fileSize: file.size,
        uploadDate: new Date().toISOString(),
        statementType: 'Balance Sheet',
        fiscalPeriod: '2023',
        ocrStatus: 'processing',
        ocrProgress: 0
      })
    );
    setUploads((prev) => [...prev, ...newUploads]);
    // Simulate OCR processing
    newUploads.forEach((upload, idx) => {
      simulateOcrProgress(upload.id, idx * 1000);
    });
  };
  const simulateOcrProgress = (uploadId: string, delay: number) => {
    setTimeout(() => {
      const interval = setInterval(() => {
        setUploads((prev) =>
        prev.map((u) => {
          if (u.id === uploadId) {
            const newProgress = Math.min(u.ocrProgress + 10, 100);
            if (newProgress === 100) {
              clearInterval(interval);
              return {
                ...u,
                ocrProgress: 100,
                ocrStatus: 'completed',
                ocrAccuracy: 92 + Math.random() * 6,
                extractedFieldCount: 45 + Math.floor(Math.random() * 10),
                flaggedFieldCount: Math.floor(Math.random() * 3)
              };
            }
            return {
              ...u,
              ocrProgress: newProgress
            };
          }
          return u;
        })
        );
      }, 300);
    }, delay);
  };
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'processing':
        return <Clock className="h-5 w-5 text-blue-600 animate-spin" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <FileText className="h-5 w-5 text-slate-400" />;
    }
  };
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
    handleFileUpload(e.dataTransfer.files);
  };
  const removeUpload = (id: string) => {
    setUploads((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Document Uploading
          </h1>
          <p className="text-slate-500 mt-2 text-lg">
            Upload financial statements for automated extraction
          </p>
        </div>

        {/* Selection Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                    Select Company
                </label>
                <Select
                    value={selectedCompany}
                    onChange={(e) => setSelectedCompany(e.target.value)}
                    options={[
                    { value: 'comp-1', label: 'Acme Corp' },
                    { value: 'comp-2', label: 'Globex Inc' },
                    { value: 'comp-3', label: 'Soylent Corp' }
                    ]}
                />
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">
                    Mapping History
                </label>
                <div className="h-[42px] flex items-center text-slate-600 bg-blue-50 border border-blue-100 rounded-md px-4">
                    <CheckCircle className="h-5 w-5 text-blue-500 mr-2" />
                    <span>3 previous mappings available</span>
                </div>
            </div>
        </div>

        {/* Upload Area */}
        <div className="space-y-4">
            <div
                className={`border-2 border-dashed rounded-lg h-[300px] flex flex-col items-center justify-center text-center transition-colors ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:border-slate-400'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload')?.click()}
            >
                <Upload className="h-10 w-10 text-slate-400 mb-6" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    Drop files here or click to upload
                </h3>
                <p className="text-slate-500 max-w-md mx-auto">
                    Upload Balance Sheet, Income Statement, and Cash Flow statements (PDF, 6+ years)
                </p>
                <input
                    type="file"
                    multiple
                    accept=".pdf"
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                    id="file-upload"
                />
            </div>
            
            <div className="flex justify-end">
                <Button 
                    variant="primary" 
                    className="px-8 bg-blue-600 hover:bg-blue-700"
                    onClick={() => document.getElementById('file-upload')?.click()}
                >
                    Select Files
                </Button>
            </div>
        </div>

        {/* Upload Progress */}
        {uploads.length > 0 &&
        <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Processing Documents</span>
                <Badge variant="neutral">{uploads.length} files</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {uploads.map((upload) =>
              <div
                key={upload.id}
                onClick={() => {
                  if (upload.ocrStatus === 'completed') {
                    navigate(`/spread/${upload.id}`);
                  }
                }}
                className={`flex items-center space-x-4 p-4 bg-slate-50 rounded-lg border border-slate-200 transition-colors ${
                  upload.ocrStatus === 'completed'
                    ? 'cursor-pointer hover:bg-slate-100 hover:border-slate-300'
                    : ''
                }`}
              >

                    {getStatusIcon(upload.ocrStatus)}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {upload.fileName}
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeUpload(upload.id);
                          }}
                          className="text-slate-400 hover:text-slate-600 ml-2"
                        >

                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {upload.ocrStatus === 'processing' &&
                  <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>OCR Processing...</span>
                            <span>{upload.ocrProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2">
                            <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${upload.ocrProgress}%`
                        }} />

                          </div>
                        </div>
                  }

                      {upload.ocrStatus === 'completed' &&
                  <div className="flex items-center space-x-4 text-xs text-slate-600">
                          <span className="flex items-center">
                            <CheckCircle className="h-3 w-3 text-green-600 mr-1" />
                            {upload.ocrAccuracy?.toFixed(1)}% accuracy
                          </span>
                          <span>
                            {upload.extractedFieldCount} fields extracted
                          </span>
                          {upload.flaggedFieldCount! > 0 &&
                    <Badge variant="warning" className="text-xs">
                              {upload.flaggedFieldCount} flagged
                            </Badge>
                    }
                        </div>
                  }
                    </div>
                  </div>
              )}
              </div>


            </CardContent>
          </Card>
        }
      </div>
    </div>);

}