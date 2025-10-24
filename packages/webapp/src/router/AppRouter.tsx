import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardPage from '../pages/DashboardPage';
import DocumentsPage from '../pages/DocumentsPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import SettingsPage from '../pages/SettingsPage';
import HelpPage from '../pages/HelpPage';
import LoginPage from '../pages/LoginPage';
import SignUpPage from '../pages/SignUpPage';
import LandingPage from '../pages/LandingPage';

const AppRouter: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardLayout title='Dashboard' subtitle="Welcome back! Here's what's happening with your documents." />}>
            <Route index element={<DashboardPage />} />
          </Route>
          <Route path="/documents" element={<DashboardLayout title='Documents' subtitle="Manage your documents" />}>
            <Route index element={<DocumentsPage />} />
          </Route>
          <Route path="/analytics" element={<DashboardLayout title='Analytics' subtitle="Usage insights and reports" />}>
            <Route index element={<AnalyticsPage />} />
          </Route>
          <Route path="/settings" element={<DashboardLayout title='Settings' subtitle="Account preferences" />}>
            <Route index element={<SettingsPage />} />
          </Route>
          <Route path="/help" element={<DashboardLayout title='Help & Support' subtitle="Get help and support" />}>
            <Route index element={<HelpPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default AppRouter;