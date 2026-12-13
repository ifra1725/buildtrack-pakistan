import React, { useLayoutEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { ProjectsPublicPage } from './pages/public/ProjectsPublicPage';
import { ProjectPublicDetailPage } from './pages/public/ProjectPublicDetailPage';
import { ContactPage } from './pages/public/ContactPage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/auth/AuthPages';
import { DashboardLayout } from './components/DashboardLayout';
import { DashboardOverview } from './pages/dashboard/DashboardOverview';
import { ProjectDetailDashboard, ProjectsListPage } from './pages/dashboard/ProjectsModule';
import { ContractorsPage } from './pages/dashboard/ContractorsPage';
import { EmployeesPage } from './pages/dashboard/EmployeesPage';
import { TasksMilestonesPage } from './pages/dashboard/TasksMilestonesPage';
import { MaterialsPage, PurchaseRequestsPage } from './pages/dashboard/MaterialsPurchasePages';
import { BudgetExpensesPage } from './pages/dashboard/BudgetExpensesPage';
import { DocumentsPage, ProgressReportsPage } from './pages/dashboard/ProgressDocumentsPages';
import { AiRiskPage, AnalyticsPage } from './pages/dashboard/AiRiskAnalyticsPages';
import { SettingsPage, UserManagementPage } from './pages/dashboard/UsersSettingsPages';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Public Website Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/projects" element={<ProjectsPublicPage />} />
          <Route path="/projects/:id" element={<ProjectPublicDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Role-Based Dashboard Routes */}
          <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/dashboard/*" element={<Navigate to="/app/dashboard" replace />} />
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardOverview />} />
            <Route path="projects" element={<ProjectsListPage />} />
            <Route path="projects/:id" element={<ProjectDetailDashboard />} />
            <Route path="contractors" element={<ContractorsPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="attendance" element={<EmployeesPage />} />
            <Route path="tasks" element={<TasksMilestonesPage />} />
            <Route path="materials" element={<MaterialsPage />} />
            <Route path="purchase-requests" element={<PurchaseRequestsPage />} />
            <Route path="budget" element={<BudgetExpensesPage />} />
            <Route path="progress-reports" element={<ProgressReportsPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="ai-risk" element={<AiRiskPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
