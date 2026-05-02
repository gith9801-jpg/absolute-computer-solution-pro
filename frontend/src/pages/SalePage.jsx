import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { FaShoppingCart, FaFire, FaTags, FaStar, FaStarHalfAlt, FaWrench, FaCalendarAlt, FaClock, FaShieldAlt } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SalePage = () => {
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    fetchSaleItems();
  }, []);

  const fetchSaleItems = async () => {
    try {
      const res = await axios.get('/products');
      const allItems = res.data;
      
      // Filter products (non-service items) and add random discount
      const productItems = allItems
        .filter(p => !p.isService && p.category !== 'service')
        .slice(0, 8)
        .map(p => ({ ...p, discount: Math.floor(Math.random() * 40) + 10, itemType: 'product' }));
      
      // Filter services and add random discount
      const serviceItems = allItems
        .filter(p => p.isService === true || p.category === 'service')
        .slice(0, 4)
        .map(s => ({ ...s, discount: Math.floor(Math.random() * 30) + 5, itemType: 'service' }));
      
      setProducts(productItems);
      setServices(serviceItems);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load sale items');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (item) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      window.location.href = '/login';
      return;
    }
    
    const itemType = item.itemType === 'service' ? 'service' : 'product';
    const quantity = itemType === 'service' ? 1 : 1;
    
    await addToCart(item, quantity, itemType);
  };

  const getItemName = (item) => {
    return item.name;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="inline-block w-12 h-12 border-4 border-dark-yellow border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-600">Loading sale items...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Sale Header */}
      <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-2xl p-8 mb-8 text-white text-center">
        <FaFire className="text-5xl mx-auto mb-4" />
        <h1 className="text-4xl font-bold mb-2">Flash Sale!</h1>
        <p className="text-xl">Up to 50% off on selected items</p>
        <p className="text-sm mt-2">Limited time offer - Shop now!</p>
      </div>

      {/* Products Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold flex items-center">
              <FaTags className="text-dark-yellow mr-2" /> Products on Sale
            </h2>
            <p className="text-gray-500 text-sm mt-1">Great deals on computer products</p>
          </div>
          <Link to="/products" className="text-dark-yellow hover:underline text-sm">
            View All Products →
          </Link>
        </div>
        
        {products.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-2xl">
            <p className="text-gray-500">No products on sale at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <div key={product._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition group relative">
                <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full z-10">
                  -{product.discount}%
                </div>
                <Link to={`/product/${product._id}`}>
                  <img 
                    src={product.images?.[0] || '/placeholder.jpg'} 
                    alt={getItemName(product)} 
                    className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"%3E%3Crect width="300" height="300" fill="%23f0f0f0"/%3E%3Ctext x="150" y="150" text-anchor="middle" dy=".3em" fill="%23999"%3ENo Image%3C/text%3E%3C/svg%3E';
                    }}
                  />
                </Link>
                <div className="p-4">
                  <Link to={`/product/${product._id}`}>
                    <h3 className="font-semibold mb-1 line-clamp-1 hover:text-dark-yellow transition">{getItemName(product)}</h3>
                  </Link>
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400 text-sm">
                      <FaStar /><FaStar /><FaStar /><FaStar /><FaStarHalfAlt />
                    </div>
                    <span className="text-xs text-gray-500 ml-1">(128)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-dark-yellow font-bold text-xl">
                        {(product.price * (1 - product.discount / 100)).toFixed(2)} Frw
                      </span>
                      <span className="text-sm text-gray-400 line-through ml-2">{product.price} Frw</span>
                    </div>
                    <button 
                      onClick={() => handleAddToCart(product)} 
                      className="bg-dark-green text-white p-2 rounded-full hover:bg-opacity-80 transition"
                    >
                      <FaShoppingCart size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Services Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold flex items-center">
              <FaWrench className="text-dark-yellow mr-2" /> Services on Sale
            </h2>
            <p className="text-gray-500 text-sm mt-1">Discounted professional services</p>
          </div>
          <Link to="/services" className="text-dark-yellow hover:underline text-sm">
            View All Services →
          </Link>
        </div>
        
        {services.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-2xl">
            <p className="text-gray-500">No services on sale at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <div key={service._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition group relative">
                <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full z-10">
                  -{service.discount}%
                </div>
                <div className="p-6 text-center">
                  <div className="text-dark-yellow text-5xl mb-3">
                    <FaWrench />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{getItemName(service)}</h3>
                  <p className="text-gray-500 text-xs mb-3 line-clamp-2">{service.description}</p>
                  <div className="flex items-center justify-center space-x-2 text-xs text-gray-500 mb-4">
                    <FaClock className="text-dark-yellow" />
                    <span>{service.duration || '1-2 hours'}</span>
                    <span className="mx-1">•</span>
                    <FaShieldAlt className="text-dark-yellow" />
                    <span>{service.warranty || '30-day'}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <div>
                      <span className="text-dark-yellow font-bold text-xl">
                        {(service.price * (1 - service.discount / 100)).toFixed(2)} Frw
                      </span>
                      <span className="text-sm text-gray-400 line-through ml-2">{service.price} Frw</span>
                    </div>
                    <button 
                      onClick={() => handleAddToCart(service)} 
                      className="bg-dark-green text-white p-2 rounded-full hover:bg-opacity-80 transition"
                    >
                      <FaCalendarAlt size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* No Items Message */}
      {products.length === 0 && services.length === 0 && (
        <div className="text-center py-16">
          <FaTags className="text-6xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Sale Items</h3>
          <p className="text-gray-500">Check back soon for exciting deals and discounts!</p>
          <div className="flex justify-center gap-4 mt-6">
            <Link to="/">
              <button className="bg-dark-yellow text-black px-6 py-2 rounded-full font-semibold hover:bg-yellow-600 transition">
                Shop Products
              </button>
            </Link>
            <Link to="/services">
              <button className="border border-dark-green text-dark-green px-6 py-2 rounded-full font-semibold hover:bg-dark-green hover:text-white transition">
                Browse Services
              </button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalePage;