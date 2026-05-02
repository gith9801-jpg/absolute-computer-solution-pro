import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AlertProvider } from './contexts/AlertContext';
import UserNavbar from './components/UserNavbar';
import AdminNavbar from './components/AdminNavbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import CategoryPage from './pages/CategoryPage';
import SearchPage from './pages/SearchPage';
import ProductDetail from './pages/ProductDetail';
import SalePage from './pages/SalePage';
import ProductList from './pages/ProductList';

function App() {
  const location = useLocation();
  
  // Choose navbar based on route
  const isAdminRoute = location.pathname === '/admin';
  const isUserDashboardRoute = location.pathname === '/dashboard';
  
  // Pages where footer should be hidden
  const hideFooterPaths = ['/login', '/register', '/admin', '/dashboard'];
  const shouldHideFooter = hideFooterPaths.includes(location.pathname);

  return (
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
        
        {/* Render appropriate navbar */}
        {isAdminRoute ? <AdminNavbar /> : <UserNavbar />}
        
        <main className="flex-grow">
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
          </Routes>
        </main>
        
        {!shouldHideFooter && <Footer />}
      </div>
    </AlertProvider>
  );
}

export default App;