import { ThemeProvider } from './contexts/ThemeContext';
import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AlertProvider } from './contexts/AlertContext';
import UserNavbar from './components/UserNavbar';
import AdminNavbar from './components/AdminNavbar';
import Footer from './components/Footer';
import LoadingSpinner from './components/LoadingSpinner';

// Lazy load all page components for code splitting and global loading indicator
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Contact = lazy(() => import('./pages/Contact'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const SalePage = lazy(() => import('./pages/SalePage'));
const ProductList = lazy(() => import('./pages/ProductList'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));

function App() {
  const location = useLocation();
  
  const isAdminRoute = location.pathname === '/admin';
  const hideFooterPaths = ['/login', '/register', '/admin', '/dashboard', '/forgot-password', '/reset-password'];
  const shouldHideFooter = hideFooterPaths.includes(location.pathname);

  return (
      <ThemeProvider>
    <AlertProvider>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
              borderRadius: '0.5rem',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#fbbf24',
                secondary: '#000000',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#ffffff',
              },
            },
          }}
        />
        
        {isAdminRoute ? <AdminNavbar /> : <UserNavbar />}
        
        <main className="flex-grow">
          <Suspense fallback={<LoadingSpinner fullScreen />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/category/:categoryName" element={<CategoryPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/sale" element={<SalePage />} />
              <Route path="/products" element={<ProductList />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Routes>
          </Suspense>
        </main>
        
        {!shouldHideFooter && <Footer />}
      </div>
    </AlertProvider>
     </ThemeProvider>
  );
}

export default App;