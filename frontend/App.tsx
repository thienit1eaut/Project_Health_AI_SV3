
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import AdminLayout from './components/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Search from './pages/Search';
import DoctorDetail from './pages/DoctorDetail';
import Booking from './pages/Booking';
import Dashboard from './pages/Dashboard';
import Blog from './pages/Blog';
import ArticleDetail from './pages/ArticleDetail';
import Login from './pages/Login';
import Register from './pages/Register';

// Admin Pages
import Admin from './pages/Admin';
import ManageDoctors from './pages/admin/ManageDoctors';
import DoctorDetailManagement from './pages/admin/DoctorDetailManagement';
import ManageAppointments from './pages/admin/ManageAppointments';
import ManageHospitals from './pages/admin/ManageHospitals';
import ManageUsers from './pages/admin/ManageUsers';
import ManageArticles from './pages/admin/ManageArticles';

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/doctor/:id" element={<DoctorDetail />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:id" element={<ArticleDetail />} /> {/* New Route */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin', 'nhanvien']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Admin />} />
          <Route path="appointments" element={<ManageAppointments />} />
          <Route path="doctors" element={<ManageDoctors />} />
          <Route path="doctors/:id" element={<DoctorDetailManagement />} />
          <Route path="hospitals" element={<ManageHospitals />} />
          <Route path="patients" element={<ManageUsers />} />
          <Route path="articles" element={<ManageArticles />} />
          <Route path="settings" element={<div className="p-4 bg-white rounded shadow">Cài đặt hệ thống (Coming soon)</div>} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;
