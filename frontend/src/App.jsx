import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/auth';

// Pages
import LoginPage from './pages/LoginPage';
import ClientQueuePage from './pages/ClientQueuePage';
import AdminDashboard from './pages/AdminDashboard';
import BarberDashboard from './pages/BarberDashboard';
import QueueEnrollPage from './pages/QueueEnrollPage';
import NotFoundPage from './pages/NotFoundPage';

// Protected Route Component — staff only (admin / barber). Clients never log in,
// their clientId in the URL is their ticket, so client routes stay public.
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, token } = useAuthStore();

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to={`/${user?.role}`} />;
  }

  return children;
};

// Older printed QR codes / links point at /client/queue/:clientId — keep them working
const ClientQueueAlias = () => {
  const { clientId } = useParams();
  return <Navigate to={`/queue/status/${clientId}`} replace />;
};

export default function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* Staff login */}
        <Route path="/login" element={<LoginPage />} />

        {/* Client routes — public, no auth. The clientId in the URL is the ticket. */}
        <Route path="/queue/join" element={<QueueEnrollPage />} />
        <Route path="/queue/status/:clientId" element={<ClientQueuePage />} />
        <Route path="/client/queue/:clientId" element={<ClientQueueAlias />} />

        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Barber Routes */}
        <Route
          path="/barber/*"
          element={
            <ProtectedRoute requiredRole="barber">
              <BarberDashboard />
            </ProtectedRoute>
          }
        />

        {/* The QR code is the real entry point of the app, not staff login */}
        <Route path="/" element={<Navigate to="/queue/join" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}
