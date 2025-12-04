import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import AuthCallback from './pages/AuthCallback';
import { AuthProvider, useAuth } from './context/AuthContext';

import Orders from './pages/Orders';
import Bills from './pages/Bills';
import Expenses from './pages/Expenses';
import Subscriptions from './pages/Subscriptions';
import Passwords from './pages/Passwords';

import Gallery from './pages/Gallery';
import Events from './pages/Events';
import Alerts from './pages/Alerts';

import GroupSelection from './pages/GroupSelection';
import GroupSettings from './pages/GroupSettings';

// Protected Route Wrapper
const ProtectedRoute = () => {
  const { isAuthenticated, isLoading, selectedHousehold } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (!selectedHousehold && location.pathname !== '/expenses') {
    return <Navigate to="/select-group" replace />;
  }

  return <Outlet />;
};

// Protected Route Wrapper

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* Route for group selection - authenticated but no group selected yet */}
          <Route path="/select-group" element={
            <ProtectedRouteWithoutGroupCheck>
              <GroupSelection />
            </ProtectedRouteWithoutGroupCheck>
          } />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="orders" element={<Orders />} />
              <Route path="bills" element={<Bills />} />
              <Route path="expenses" element={<Expenses />} />
              <Route path="subscriptions" element={<Subscriptions />} />
              <Route path="passwords" element={<Passwords />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="events" element={<Events />} />
              <Route path="alerts" element={<Alerts />} />
              <Route path="settings" element={<GroupSettings />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

import React from 'react';

const ProtectedRouteWithoutGroupCheck = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/auth" replace />;
};

export default App;
