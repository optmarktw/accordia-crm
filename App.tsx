import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout.tsx';
import { Dashboard } from './pages/Dashboard.tsx';
import { BusinessClients } from './pages/BusinessClients.tsx';
import { IndividualClients } from './pages/IndividualClients.tsx';
import { PracticeIntelligence } from './pages/PracticeIntelligence.tsx';
import { Settings } from './pages/Settings.tsx';
import { Tasks } from './pages/Tasks.tsx';
import { Billing } from './pages/Billing.tsx';
import { Invoices } from './pages/Invoices.tsx';
import { Documents } from './pages/Documents.tsx';
import { Communications } from './pages/Communications.tsx';
import { WorkloadAnalytics } from './pages/WorkloadAnalytics.tsx';
import { Reports } from './pages/Reports.tsx';
import { Templates } from './pages/Templates.tsx';
import { ClientPortal } from './pages/ClientPortal.tsx';
import { ComplianceHub } from './pages/ComplianceHub.tsx';
import { RegionalAnalytics } from './pages/RegionalAnalytics.tsx';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/intelligence" element={<PracticeIntelligence />} />
          <Route path="/clients/individual" element={<IndividualClients />} />
          <Route path="/clients/business" element={<BusinessClients />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/portal" element={<ClientPortal />} />
          <Route path="/compliance" element={<ComplianceHub />} />
          <Route path="/workload" element={<WorkloadAnalytics />} />
          <Route path="/regional" element={<RegionalAnalytics />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/billing/invoices" element={<Invoices />} />
          <Route path="/billing/time" element={<Billing />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/communications" element={<Communications />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;