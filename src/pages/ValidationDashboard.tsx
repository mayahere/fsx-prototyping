import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Zap } from
'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { ValidationCheck } from '../types';
import { mockValidationChecks } from '../utils/mockData';

export function ValidationDashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [validationChecks, setValidationChecks] = useState<ValidationCheck[]>(mockValidationChecks);
  const passCount = validationChecks.filter((c) => c.status === 'pass').length;
  const warningCount = validationChecks.filter(
    (c) => c.status === 'warning'
  ).length;
  const failCount = validationChecks.filter((c) => c.status === 'fail').length;
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return null;
    }
  };
  const autoFixIssues = () => {
    setValidationChecks((prev) =>
    prev.map((check) =>
    check.canAutoFix ?
    {
      ...check,
      status: 'pass',
      message: 'Auto-fixed: ' + check.message
    } :
    check
    )
    );
  };
  const canProceed = failCount === 0;
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="h-14 border-b border-slate-200 flex items-center justify-between px-6 bg-white sticky top-0 z-20">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(`/mapping/${id}`)}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">

            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-sm font-semibold text-slate-900">
              Validation Dashboard
            </h1>
            <p className="text-xs text-slate-500">Acme Corp - FY 2023</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {warningCount > 0 &&
          <Button variant="outline" size="sm" onClick={autoFixIssues}>
              <Zap className="mr-2 h-4 w-4" />
              Auto-Fix Issues
            </Button>
          }
          <Button
            disabled={!canProceed}
            onClick={() => navigate(`/spread/${id}`)}>

            {canProceed ? 'Proceed to Spreading' : 'Fix Issues to Proceed'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto p-8 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Passed</p>
                  <p className="text-3xl font-bold text-green-600">
                    {passCount}
                  </p>
                </div>
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Warnings</p>
                  <p className="text-3xl font-bold text-amber-500">
                    {warningCount}
                  </p>
                </div>
                <AlertTriangle className="h-10 w-10 text-amber-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 mb-1">Failed</p>
                  <p className="text-3xl font-bold text-red-600">{failCount}</p>
                </div>
                <XCircle className="h-10 w-10 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Validation Checks */}
        <Card>
          <CardHeader>
            <CardTitle>Validation Checks</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              {validationChecks.map((check) =>
              <div
                key={check.id}
                className={`p-4 rounded-lg border-2 transition-all ${check.status === 'pass' ? 'bg-green-50 border-green-200' : check.status === 'warning' ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200'}`}>

                  <div className="flex items-start space-x-4">
                    {getStatusIcon(check.status)}

                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-slate-900">
                          {check.name}
                        </h3>
                        <Badge
                        variant={
                        check.status === 'pass' ?
                        'success' :
                        check.status === 'warning' ?
                        'warning' :
                        'error'
                        }>

                          {check.status.toUpperCase()}
                        </Badge>
                      </div>

                      <p className="text-sm text-slate-600 mb-2">
                        {check.description}
                      </p>

                      <p
                      className={`text-sm font-medium ${check.status === 'pass' ? 'text-green-700' : check.status === 'warning' ? 'text-amber-700' : 'text-red-700'}`}>

                        {check.message}
                      </p>

                      {check.affectedCells &&
                    check.affectedCells.length > 0 &&
                    <div className="mt-3 flex items-center space-x-2">
                            <Button size="sm" variant="outline">
                              Jump to Cell {check.affectedCells[0]}
                            </Button>
                            {check.canAutoFix &&
                      <Button size="sm" variant="primary">
                                <Zap className="h-3 w-3 mr-1" />
                                Auto-Fix
                              </Button>
                      }
                          </div>
                    }
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>);

}