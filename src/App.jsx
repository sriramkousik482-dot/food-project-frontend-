import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import DonorDashboard from './pages/DonorDashboard';
import RecipientDashboard from './pages/RecipientDashboard';
import AnalystDashboard from './pages/AnalystDashboard';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ParticleBackground from './components/ParticleBackground';

function App() {
  const { isAuthenticated, hasRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const ProtectedRoute = ({ children, allowedRoles }) => {
    if (!isAuthenticated()) {
      return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.some(role => hasRole(role))) {
      return <Navigate to="/login" replace />;
    }

    return children;
  };

  const DashboardLayout = ({ children }) => (
    <div className="min-h-screen relative overflow-hidden">
      <ParticleBackground />
      <div className="relative z-20">
        <Topbar />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <DashboardLayout>
                <AdminDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/donor/*"
          element={
            <ProtectedRoute allowedRoles={['DONOR']}>
              <DashboardLayout>
                <DonorDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/recipient/*"
          element={
            <ProtectedRoute allowedRoles={['RECIPIENT']}>
              <DashboardLayout>
                <RecipientDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/analyst/*"
          element={
            <ProtectedRoute allowedRoles={['ANALYST']}>
              <DashboardLayout>
                <AnalystDashboard />
              </DashboardLayout>
            </ProtectedRoute>
          }
        />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;