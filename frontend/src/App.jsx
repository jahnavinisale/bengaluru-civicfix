import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Shared Complaint Details Page
import ComplaintDetailsPage from './pages/ComplaintDetailsPage';

// Citizen Pages
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import SubmitComplaintPage from './pages/citizen/SubmitComplaintPage';
import MyComplaintsPage from './pages/citizen/MyComplaintsPage';
import ProfilePage from './pages/citizen/ProfilePage';

// Official Pages
import OfficialDashboard from './pages/official/OfficialDashboard';
import AssignedComplaintsPage from './pages/official/AssignedComplaintsPage';
import UpdateStatusPage from './pages/official/UpdateStatusPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AllComplaintsPage from './pages/admin/AllComplaintsPage';
import ManageCitizensPage from './pages/admin/ManageCitizensPage';
import ManageOfficialsPage from './pages/admin/ManageOfficialsPage';
import AssignComplaintsPage from './pages/admin/AssignComplaintsPage';
import ManageCategoriesPage from './pages/admin/ManageCategoriesPage';
import AnalyticsPage from './pages/admin/AnalyticsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Citizen Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
                <Route path="/citizen/submit" element={<SubmitComplaintPage />} />
                <Route path="/citizen/complaints" element={<MyComplaintsPage />} />
                <Route path="/citizen/complaints/:id" element={<ComplaintDetailsPage />} />
                <Route path="/citizen/complaints/:id/edit" element={<SubmitComplaintPage />} />
                <Route path="/citizen/profile" element={<ProfilePage />} />
              </Route>
            </Route>

            {/* Official Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['official']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/official/dashboard" element={<OfficialDashboard />} />
                <Route path="/official/complaints" element={<AssignedComplaintsPage />} />
                <Route path="/official/complaints/:id" element={<ComplaintDetailsPage />} />
                <Route path="/official/update-status" element={<UpdateStatusPage />} />
              </Route>
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/complaints" element={<AllComplaintsPage />} />
                <Route path="/admin/complaints/:id" element={<ComplaintDetailsPage />} />
                <Route path="/admin/citizens" element={<ManageCitizensPage />} />
                <Route path="/admin/officials" element={<ManageOfficialsPage />} />
                <Route path="/admin/assign" element={<AssignComplaintsPage />} />
                <Route path="/admin/categories" element={<ManageCategoriesPage />} />
                <Route path="/admin/analytics" element={<AnalyticsPage />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
