import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { DocumentUpload } from './pages/DocumentUpload';

import { ValidationDashboard } from './pages/ValidationDashboard';
import { SpreadingInterface } from './pages/SpreadingInterface';
import { ReviewMode } from './pages/ReviewMode';
import { AnalysisResults } from './pages/AnalysisResults';
import { SpreadingRules } from './pages/SpreadingRules';
import { NewCompany } from './pages/NewCompany';
export function App() {
  return <BrowserRouter>
      <Routes>
        <Route path="/companies/new" element={<NewCompany />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/upload" element={<DocumentUpload />} />
        <Route path="/mapping/:id" element={<SpreadingInterface mode="mapping" />} />
        <Route path="/validation/:id" element={<ValidationDashboard />} />
        <Route path="/spread/:id" element={<SpreadingInterface mode="spreading" />} />
        <Route path="/review/:id" element={<ReviewMode />} />
        <Route path="/company-results/:companyId" element={<AnalysisResults />} />
        <Route path="/spreading-rules" element={<SpreadingRules />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>;
}