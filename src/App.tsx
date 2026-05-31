import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LandingPage    from './pages/Landing';
import Dashboard      from './pages/Dashboard/Dashboard';
import CRM            from './pages/CRM';
import Clients        from './pages/Clients';
import Projects       from './pages/Projects';
import Calendar       from './pages/Calendar';
import Chat           from './pages/Chat';
import Wiki           from './pages/Wiki';
import Support        from './pages/Support';
import Finance        from './pages/Finance';
import Settings       from './pages/Settings';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/"        element={<LandingPage />} />

          {/* Protected app routes */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index                  element={<Dashboard />} />
            <Route path="crm"             element={<ProtectedRoute permission="view_crm"><CRM /></ProtectedRoute>} />
            <Route path="clients"         element={<ProtectedRoute permission="view_clients"><Clients /></ProtectedRoute>} />
            <Route path="projects"        element={<ProtectedRoute permission="view_projects"><Projects /></ProtectedRoute>} />
            <Route path="calendar"        element={<ProtectedRoute permission="view_calendar"><Calendar /></ProtectedRoute>} />
            <Route path="chat"            element={<ProtectedRoute permission="view_chat"><Chat /></ProtectedRoute>} />
            <Route path="wiki"            element={<ProtectedRoute permission="view_wiki"><Wiki /></ProtectedRoute>} />
            <Route path="support"         element={<ProtectedRoute permission="view_support"><Support /></ProtectedRoute>} />
            <Route path="finance"         element={<ProtectedRoute permission="view_finance"><Finance /></ProtectedRoute>} />
            <Route path="settings"        element={<ProtectedRoute permission="view_settings"><Settings /></ProtectedRoute>} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
