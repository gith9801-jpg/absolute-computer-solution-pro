import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import axios from 'axios';
import { FaMapMarker, FaPhone, FaUser, FaCreditCard, FaTruck, FaSpinner } from 'react-icons/fa';
import { showErrorAlert, showLoadingAlert, closeAlert, showSuccessAlert } from '../utils/sweetAlert';

const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useCart();
  const { user, token } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: 'Red Deer',
    postalCode: '',
    paymentMethod: 'cash'
  });
  
  const [loading, setLoading] = useState(false);

  // Check if user is logged in, redirect to login if not
  useEffect(() => {
    if (!user) {
      showErrorAlert('Login Required', 'Please login to proceed to checkout');
      navigate('/login');
    } else {
      // Pre-fill form with user data
      setFormData({
        name: user?.username || '',
        phone: user?.phoneNumber || '',
        address: user?.location || '',
        city: 'Red Deer',
        postalCode: '',
        paymentMethod: 'cash'
      });
    }
  }, [user, navigate]);

useEffect(() => {
  if (!user) {
    // Save current cart to localStorage before redirect
    localStorage.setItem('redirect_after_login', '/checkout');
    showErrorAlert('Login Required', 'Please login to complete your purchase');
    navigate('/login');
  }
}, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      showErrorAlert('Login Required', 'Please login to place your order');
      navigate('/login');
      return;
    }
    
    if (!formData.name || !formData.phone || !formData.address) {
      showErrorAlert('Missing Information', 'Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    showLoadingAlert('Processing Order...', 'Please wait while we place your order');
    
    const orderData = {
      items: cart.map(item => ({
        product: item.product._id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        itemType: item.itemType
      })),
      totalAmount: getCartTotal(),
      customerInfo: {
        name: formData.name,
        phone: formData.phone,
        address: `${formData.address}, ${formData.city}, ${formData.postalCode || ''}`
      },
      paymentMethod: formData.paymentMethod,
      userId: user.id
    };
    
    try {
      const response = await axios.post('/orders', orderData, {
        headers: { 'x-auth-token': token }
      });
      
      if (response.data) {
        closeAlert();
        showSuccessAlert('Order Placed!', 'Your order has been placed successfully. Redirecting to dashboard...', 2000);
        clearCart();
        
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 2000);
      }
    } catch (err) {
      closeAlert();
      console.error('Order error:', err.response?.data || err.message);
      showErrorAlert('Order Failed', err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const content = {
    en: {
      title: 'Checkout',
      contactInfo: 'Contact Information',
      shippingInfo: 'Shipping Information',
      paymentInfo: 'Payment Method',
      orderSummary: 'Order Summary',
      name: 'Full Name',
      phone: 'Phone Number',
      address: 'Address',
      city: 'City',
      postalCode: 'Postal Code',
      paymentMethod: 'Select Payment Method',
      cash: 'Cash on Delivery',
      card: 'Credit/Debit Card',
      placeOrder: 'Place Order',
      placingOrder: 'Placing Order...',
      items: 'items',
      shipping: 'Shipping',
      freeShipping: 'Free Shipping',
      total: 'Total'
    },
    fr: {
      title: 'Validation de commande',
      contactInfo: 'Coordonnées',
      shippingInfo: 'Informations de livraison',
      paymentInfo: 'Mode de paiement',
      orderSummary: 'Récapitulatif de la commande',
      name: 'Nom complet',
      phone: 'Numéro de téléphone',
      address: 'Adresse',
      city: 'Ville',
      postalCode: 'Code postal',
      paymentMethod: 'Mode de paiement',
      cash: 'Paiement à la livraison',
      card: 'Carte de crédit/débit',
      placeOrder: 'Passer la commande',
      placingOrder: 'Traitement...',
      items: 'articles',
      shipping: 'Livraison',
      freeShipping: 'Livraison gratuite',
      total: 'Total'
    },
    rw: {
      title: 'Kwishyura',
      contactInfo: 'Amakuru yawe',
      shippingInfo: 'Aho yohererezwa',
      paymentInfo: 'Uko wishyura',
      orderSummary: 'Ibyo uguze',
      name: 'Izina ryose',
      phone: 'Numero ya terefone',
      address: 'Aho uba',
      city: 'Umujyi',
      postalCode: 'Kode ya posita',
      paymentMethod: 'Uburyo bwo kwishyura',
      cash: 'Kwishyura utakiriwe',
      card: 'Ikarita',
      placeOrder: 'Tanga etage',
      placingOrder: 'Birakora...',
      items: 'ibintu',
      shipping: 'Kohereza',
      freeShipping: 'Kohereza kubuntu',
      total: 'Igiteranyo'
    }
  };

  const text = content[language] || content.en;
  const shippingCost = getCartTotal() > 100 ? 0 : 9.99;
  const grandTotal = getCartTotal() + shippingCost;

  // Don't render if cart is empty (will redirect)
  if (cart.length === 0 && !loading) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <h1 className="text-2xl md:text-3xl font-bold mb-8">{text.title}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Contact Information */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <FaUser className="mr-2 text-dark-yellow" /> {text.contactInfo}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{text.name} *</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow dark:bg-gray-700 dark:border-gray-600"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{text.phone} *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow dark:bg-gray-700 dark:border-gray-600"
                    placeholder="+1 403-306-2405"
                  />
                </div>
              </div>
            </div>
            
            {/* Shipping Information */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <FaMapMarker className="mr-2 text-dark-yellow" /> {text.shippingInfo}
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{text.address} *</label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street address"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow dark:bg-gray-700 dark:border-gray-600"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">{text.city}</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow dark:bg-gray-700 dark:border-gray-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">{text.postalCode}</label>
                    <input
                      type="text"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-dark-yellow dark:bg-gray-700 dark:border-gray-600"
                      placeholder="T4N 1T9"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Payment Method */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center">
                <FaCreditCard className="mr-2 text-dark-yellow" /> {text.paymentInfo}
              </h2>
              <div className="space-y-3">
                <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash"
                    checked={formData.paymentMethod === 'cash'}
                    onChange={handleChange}
                    className="mr-3"
                  />
                  <span className="flex-1">{text.cash}</span>
                  <FaTruck className="text-gray-400" />
                </label>
                <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={formData.paymentMethod === 'card'}
                    onChange={handleChange}
                    className="mr-3"
                  />
                  <span className="flex-1">{text.card}</span>
                  <FaCreditCard className="text-gray-400" />
                </label>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-dark-yellow text-black py-3 rounded-lg font-semibold hover:bg-yellow-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <FaSpinner className="animate-spin" />
                  <span>{text.placingOrder}</span>
                </>
              ) : (
                <span>{text.placeOrder}</span>
              )}
            </button>
          </form>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">{text.orderSummary}</h2>
            
            <div className="space-y-3 max-h-96 overflow-y-auto mb-4">
              {cart.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm py-2 border-b dark:border-gray-700">
                  <span className="flex-1">
                    {item.product.name} 
                    <span className="text-gray-500 text-xs ml-1">x {item.quantity}</span>
                  </span>
                  <span className="font-semibold">{(item.product.price * item.quantity).toFixed(2)} Frw</span>
                </div>
              ))}
            </div>
            
            <div className="border-t pt-3 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Subtotal ({cart.length} {text.items})</span>
                <span>{getCartTotal().toFixed(2)} Frw</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">{text.shipping}</span>
                <span>{shippingCost === 0 ? text.freeShipping : `${shippingCost.toFixed(2)} Frw`}</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>{text.total}</span>
                  <span className="text-dark-yellow">{grandTotal.toFixed(2)} Frw</span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-xs space-y-1">
              <p className="font-semibold">✓ Free Shipping on orders over 14000 Frw</p>
              <p>✓ 30-day return policy</p>
              <p>✓ 1-year warranty on all products</p>
              <p>✓ Secure checkout</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;