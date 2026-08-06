import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Spinner from './components/ui/Spinner';

import Landing from './pages/Landing';
import HowItWorks from './pages/HowItWorks';
import About from './pages/About';
import Help from './pages/Help';
import TrustSafety from './pages/TrustSafety';
import Terms from './pages/legal/Terms';
import Privacy from './pages/legal/Privacy';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import NotFound from './pages/NotFound';
import Marketplace from './pages/marketplace/Marketplace';
import GigDetails from './pages/marketplace/GigDetails';
import Freelancers from './pages/marketplace/Freelancers';
import FreelancerProfile from './pages/marketplace/FreelancerProfile';

import Overview from './pages/dashboard/Overview';
import Analytics from './pages/dashboard/Analytics';
import MyGigs from './pages/dashboard/gigs/MyGigs';
import CreateGig from './pages/dashboard/gigs/CreateGig';
import EditGig from './pages/dashboard/gigs/EditGig';
import Orders from './pages/dashboard/orders/Orders';
import OrderDetail from './pages/dashboard/orders/OrderDetail';
import Messages from './pages/dashboard/messages/Messages';
import Payments from './pages/dashboard/payments/Payments';
import Wishlist from './pages/dashboard/wishlist/Wishlist';
import Settings from './pages/dashboard/settings/Settings';

import AdminOverview from './pages/dashboard/admin/AdminOverview';
import AdminUsers from './pages/dashboard/admin/AdminUsers';
import AdminGigs from './pages/dashboard/admin/AdminGigs';
import AdminOrders from './pages/dashboard/admin/AdminOrders';
import AdminPayments from './pages/dashboard/admin/AdminPayments';
import AdminCategories from './pages/dashboard/admin/AdminCategories';
import AdminReports from './pages/dashboard/admin/AdminReports';

import PaymentSuccess from './pages/payment/PaymentSuccess';
import PaymentCancel from './pages/payment/PaymentCancel';

function DashboardHome() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <AdminOverview />;
  return <Overview />;
}

function AuthOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 3500,
                  style: {
                    borderRadius: '14px',
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                  },
                }}
              />
              <Routes>
                <Route element={<MainLayout />}>
                  <Route index element={<Landing />} />
                  <Route path="how-it-works" element={<HowItWorks />} />
                  <Route path="about" element={<About />} />
                  <Route path="help" element={<Help />} />
                  <Route path="trust-safety" element={<TrustSafety />} />
                  <Route path="terms" element={<Terms />} />
                  <Route path="privacy" element={<Privacy />} />
                  <Route path="marketplace" element={<Marketplace />} />
                  <Route path="gigs/:id" element={<GigDetails />} />
                  <Route path="freelancers" element={<Freelancers />} />
                  <Route path="freelancers/:id" element={<FreelancerProfile />} />
                </Route>

                <Route
                  path="/login"
                  element={
                    <AuthOnly>
                      <Login />
                    </AuthOnly>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <AuthOnly>
                      <Register />
                    </AuthOnly>
                  }
                />

                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DashboardHome />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="orders/:id" element={<OrderDetail />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="payments" element={<Payments />} />
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route path="settings" element={<Settings />} />

                  <Route
                    path="gigs"
                    element={
                      <ProtectedRoute roles={['freelancer', 'admin']}>
                        <MyGigs />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="gigs/create"
                    element={
                      <ProtectedRoute roles={['freelancer', 'admin']}>
                        <CreateGig />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="gigs/:id/edit"
                    element={
                      <ProtectedRoute roles={['freelancer', 'admin']}>
                        <EditGig />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="analytics"
                    element={
                      <ProtectedRoute roles={['freelancer', 'admin']}>
                        <Analytics />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="admin/users"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminUsers />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="admin/gigs"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminGigs />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="admin/orders"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminOrders />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="admin/payments"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminPayments />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="admin/categories"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminCategories />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="admin/reports"
                    element={
                      <ProtectedRoute roles={['admin']}>
                        <AdminReports />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                <Route
                  path="/payment/success"
                  element={
                    <ProtectedRoute>
                      <PaymentSuccess />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/payment/cancel"
                  element={
                    <ProtectedRoute>
                      <PaymentCancel />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </NotificationProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
