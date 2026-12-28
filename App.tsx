import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { TenantHome } from './pages/TenantHome';
import { ClientDashboard } from './pages/ClientDashboard';
import { Booking } from './pages/Booking';
import { Shop } from './pages/Shop';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminAppointments, AdminServices, AdminProducts, AdminSettings, AdminStaff, AdminFeed, AdminLoyalty } from './pages/AdminFeatures';
import { SuperAdmin } from './pages/SuperAdmin';
import { Role } from './types';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: Role[] }) => {
  const { currentUser, currentTenant } = useApp();
  
  // Special case for SuperAdmin who might not have a currentTenant context initially or different flow
  if (currentUser?.role === 'superadmin') {
       return <>{children}</>;
  }

  if (!currentTenant) return <Navigate to="/" />;
  if (!currentUser) return <Navigate to="/login" />;
  
  // If allowedRoles is specified, check if user has one of them.
  if (allowedRoles) {
      if (!allowedRoles.includes(currentUser.role)) {
           // Redirect unauthorized access to a safe dashboard
           return <Navigate to="/dashboard" />;
      }
  }

  return <Layout>{children}</Layout>;
};

const AppRoutes = () => {
  // Define role groups
  const ADMIN_ROLES: Role[] = ['owner', 'manager'];
  const STAFF_ROLES: Role[] = ['owner', 'manager', 'barber'];

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/home" element={<TenantHome />} />
      <Route path="/login" element={<Login />} />
      
      {/* Super Admin */}
      <Route path="/superadmin" element={<ProtectedRoute allowedRoles={['superadmin']}><SuperAdmin /></ProtectedRoute>} />

      {/* Client Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><ClientDashboard /></ProtectedRoute>} />
      <Route path="/book" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
      <Route path="/shop" element={<ProtectedRoute><Shop /></ProtectedRoute>} />
      
      {/* Admin Dashboard */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminDashboard /></ProtectedRoute>} />
      
      {/* Appointments - Accessible by all staff */}
      <Route path="/admin/appointments" element={<ProtectedRoute allowedRoles={STAFF_ROLES}><AdminAppointments /></ProtectedRoute>} />
      
      {/* Feed - Accessible by all staff (Barbers can post, Admins can manage) */}
      <Route path="/admin/feed" element={<ProtectedRoute allowedRoles={STAFF_ROLES}><AdminFeed /></ProtectedRoute>} />
      
      {/* Owner/Manager Only */}
      <Route path="/admin/services" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminServices /></ProtectedRoute>} />
      <Route path="/admin/products" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminProducts /></ProtectedRoute>} />
      <Route path="/admin/staff" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminStaff /></ProtectedRoute>} />
      <Route path="/admin/loyalty" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminLoyalty /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={ADMIN_ROLES}><AdminSettings /></ProtectedRoute>} />
    </Routes>
  );
};

const App = () => {
  return (
    <AppProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AppProvider>
  );
};

export default App;