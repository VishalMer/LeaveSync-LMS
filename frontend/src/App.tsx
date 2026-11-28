import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { MyLeaves } from './pages/MyLeaves';
import { Approvals } from './pages/Approvals';
import { CompanyLog } from './pages/CompanyLog';
import { Directory } from './pages/Directory';
import { Holidays } from './pages/Holidays';
import { LeaveDetails } from './pages/LeaveDetails';
import { NotFound } from './pages/NotFound';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-leaves" element={<MyLeaves />} />
          <Route path="/leaves/:id" element={<LeaveDetails />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/holidays" element={<Holidays />} />
          <Route
            path="/approvals"
            element={
              <ProtectedRoute allowedRoles={['MANAGER', 'HR']}>
                <Approvals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company-log"
            element={
              <ProtectedRoute allowedRoles={['HR']}>
                <CompanyLog />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
