import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import Footer from '../components/Footer';
import { 
  FaShoppingCart, FaTruck, FaShieldAlt, FaHeadset, 
  FaClock, FaTags, FaFire, FaStar, FaStarHalfAlt, 
  FaArrowRight, FaChevronLeft, FaChevronRight, FaUserPlus,
  FaQuoteLeft, FaEnvelope, FaHeart, FaRegHeart,
  FaWrench, FaShieldVirus, FaDatabase, FaMicrochip, FaDesktop,
  FaGamepad, FaBatteryFull, FaHdd, FaMobileAlt, FaDownload,
  FaPrint, FaKeyboard, FaInfoCircle, FaFolderOpen, FaChevronDown,
  FaBolt, FaGift, FaPercent, FaCreditCard, FaExchangeAlt, FaClock as FaClockIcon,
  FaEye
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [flashSaleProducts, setFlashSaleProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [wishlist, setWishlist] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllData();
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  }, []);

  useEffect(() => {
    if (recentProducts.length > 0) {
      const slideInterval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % recentProducts.length);
      }, 6000);
      return () => clearInterval(slideInterval);
    }
  }, [recentProducts.length]);

  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 59, seconds: 59 });
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        else if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        else if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const productsRes = await axios.get('/products');
      const allProducts = productsRes.data;
      
      const actualProducts = allProducts.filter(p => !p.isService);
      setProducts(actualProducts.slice(0, 12));
      setFeaturedProducts(actualProducts.filter(p => p.featured || p.salesCount > 5).slice(0, 8));
      setFlashSaleProducts(actualProducts.slice(0, 4));
      setRecentProducts(actualProducts.slice(0, 5));
      
      const servicesData = allProducts.filter(p => p.isService === true || p.category === 'service');
      setServices(servicesData.slice(0, 6));
      
      await fetchCategories();
      await fetchTestimonials();
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/categories');
      const categoriesData = res.data;
      
      if (!categoriesData || categoriesData.length === 0) {
        setCategories([
          { id: 1, name: 'Gaming PCs', count: 0, image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400' },
          { id: 2, name: 'Components', count: 0, image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400' },
          { id: 3, name: 'Repair Services', count: 0, image: 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=400' },
          { id: 4, name: 'Data Recovery', count: 0, image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400' }
        ]);
        return;
      }
      
      const productsRes = await axios.get('/products');
      const products = productsRes.data;
      
      const categoriesWithCount = categoriesData.map(cat => ({
        id: cat._id,
        name: cat.name,
        image: cat.image,
        count: products.filter(p => 
          p.category && p.category.toLowerCase() === cat.name.toLowerCase()
        ).length
      }));
      
      setCategories(categoriesWithCount);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchTestimonials = async () => {
    try {
      const testimonialsRes = await axios.get('/testimonials');
      if (testimonialsRes.data && testimonialsRes.data.length > 0) {
        setTestimonials(testimonialsRes.data.filter(t => t.isApproved !== false).slice(0, 6));
      }
    } catch (err) {
      console.error('Error fetching testimonials:', err);
    }
  };

const handleAddToCart = async (product) => {
  // NO login check - remove any if(!user) condition
  console.log('Adding to cart:', product.name);
  
  const itemType = product.isService ? 'service' : 'product';
  const success = await addToCart(product, 1, itemType);
  
  if (success) {
    console.log('Added successfully, cart updated');
  }
};
  const handleToggleWishlist = (product) => {
    let newWishlist;
    if (wishlist.includes(product._id)) {
      newWishlist = wishlist.filter(id => id !== product._id);
      toast.success(`${product.name} removed from wishlist`);
    } else {
      newWishlist = [...wishlist, product._id];
      toast.success(`${product.name} added to wishlist`);
    }
    setWishlist(newWishlist);
    localStorage.setItem('wishlist', JSON.stringify(newWishlist));
  };

  const getProductName = (product) => {
    if (language === 'fr' && product.nameFr) return product.nameFr;
    if (language === 'rw' && product.nameRw) return product.nameRw;
    return product.name;
  };

  const getProductDescription = (product) => {
    if (language === 'fr' && product.descriptionFr) return product.descriptionFr;
    if (language === 'rw' && product.descriptionRw) return product.descriptionRw;
    return product.description;
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={i} className="text-yellow-400" />);
    }
    return stars;
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + recentProducts.length) % recentProducts.length);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % recentProducts.length);
  };

  const serviceIcons = [
    <FaShieldVirus />, <FaDownload />, <FaDatabase />, 
    <FaMicrochip />, <FaDesktop />, <FaWrench />
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      
      {/* 3D Hero Slideshow */}
      <section className="relative h-[500px] md:h-[600px] overflow-hidden perspective-1000">
        <div className="relative w-full h-full">
          {recentProducts.map((product, index) => (
            <div
              key={product._id}
              className={`absolute inset-0 transition-all duration-1000 ease-out transform-gpu ${
                index === currentSlide 
                  ? 'opacity-100 translate-x-0 rotate-y-0 scale-100 z-10' 
                  : index < currentSlide 
                    ? 'opacity-0 -translate-x-full rotate-y-90 scale-90 z-0'
                    : 'opacity-0 translate-x-full -rotate-y-90 scale-90 z-0'
              }`}
              style={{
                transformStyle: 'preserve-3d',
                backfaceVisibility: 'hidden'
              }}
            >
              <div className="absolute inset-0 bg-black/50 z-10"></div>
              {product.images?.[0] && (
                <img 
                  src={product.images[0]} 
                  alt={getProductName(product)} 
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 z-20 flex items-center">
                <div className="container mx-auto px-4">
                  <div className="max-w-2xl transform transition-all duration-700 delay-300">
                    <div className="animate-fade-in-up">
                      <span className="bg-yellow-500 text-black px-4 py-1 rounded-full text-sm font-semibold mb-4 inline-block">
                        {product.isService ? 'Professional Service' : 'Hot Deal'}
                      </span>
                      <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
                        {getProductName(product)}
                      </h1>
                      <p className="text-xl text-gray-200 mb-6 line-clamp-2">
                        {getProductDescription(product)}
                      </p>
                      <div className="flex items-center space-x-4 mb-8">
                        <span className="text-3xl font-bold text-yellow-500">{product.price} Frw</span>
                        {product.oldPrice && (
                          <span className="text-lg text-gray-300 line-through">{product.oldPrice} Frw</span>
                        )}
                      </div>
                      <div className="flex space-x-4">
                        <button
                          onClick={() => navigate(`/product/${product._id}`)}
                          className="bg-yellow-500 text-black px-8 py-3 rounded-lg text-lg font-semibold hover:bg-yellow-600 transition transform hover:scale-105 duration-200 flex items-center space-x-2"
                        >
                          <span>Shop Now</span>
                          <FaArrowRight />
                        </button>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="border-2 border-white text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-white hover:text-black transition transform hover:scale-105 duration-200 flex items-center space-x-2"
                        >
                          <FaShoppingCart />
                          <span>Add to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* 3D Navigation Buttons */}
        {recentProducts.length > 1 && (
          <>
            <button 
              onClick={prevSlide} 
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-yellow-500 text-gray-800 p-3 rounded-full transition-all duration-300 z-30 hover:scale-110 shadow-xl"
            >
              <FaChevronLeft size={20} />
            </button>
            <button 
              onClick={nextSlide} 
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-yellow-500 text-gray-800 p-3 rounded-full transition-all duration-300 z-30 hover:scale-110 shadow-xl"
            >
              <FaChevronRight size={20} />
            </button>
            
            {/* 3D Slide Indicators */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-30">
              {recentProducts.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-3 rounded-full transition-all duration-300 transform hover:scale-125 ${
                    index === currentSlide 
                      ? 'bg-yellow-500 w-10' 
                      : 'bg-white/50 w-3 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Features Strip */}
      <section className="py-8 border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center justify-center space-x-3 group cursor-pointer">
              <FaTruck className="text-yellow-500 text-2xl group-hover:scale-110 transition" />
              <div>
                <p className="font-semibold text-sm">Free Shipping</p>
                <p className="text-xs text-gray-500">On orders 100+</p>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-3 group cursor-pointer">
              <FaExchangeAlt className="text-yellow-500 text-2xl group-hover:scale-110 transition" />
              <div>
                <p className="font-semibold text-sm">Easy Returns</p>
                <p className="text-xs text-gray-500">30-day return policy</p>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-3 group cursor-pointer">
              <FaCreditCard className="text-yellow-500 text-2xl group-hover:scale-110 transition" />
              <div>
                <p className="font-semibold text-sm">Secure Payment</p>
                <p className="text-xs text-gray-500">100% secure</p>
              </div>
            </div>
            <div className="flex items-center justify-center space-x-3 group cursor-pointer">
              <FaHeadset className="text-yellow-500 text-2xl group-hover:scale-110 transition" />
              <div>
                <p className="font-semibold text-sm">24/7 Support</p>
                <p className="text-xs text-gray-500">Expert help</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flash Sale Banner */}
      <section className="container mx-auto px-4 mt-8">
        <div className="bg-yellow-500 rounded-xl p-6 text-white">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center space-x-4">
              <FaBolt className="text-3xl animate-pulse" />
              <div>
                <span className="text-sm font-semibold">FLASH SALE</span>
                <h3 className="text-xl font-bold">Up to 50% Off</h3>
                <p className="text-sm opacity-90">Limited time offer</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-black/30 backdrop-blur rounded-lg p-2 text-center min-w-[65px]">
                <span className="text-2xl font-bold">{String(timeLeft.hours).padStart(2, '0')}</span>
                <span className="text-xs block">Hours</span>
              </div>
              <span className="text-2xl font-bold">:</span>
              <div className="bg-black/30 backdrop-blur rounded-lg p-2 text-center min-w-[65px]">
                <span className="text-2xl font-bold">{String(timeLeft.minutes).padStart(2, '0')}</span>
                <span className="text-xs block">Mins</span>
              </div>
              <span className="text-2xl font-bold">:</span>
              <div className="bg-black/30 backdrop-blur rounded-lg p-2 text-center min-w-[65px]">
                <span className="text-2xl font-bold">{String(timeLeft.seconds).padStart(2, '0')}</span>
                <span className="text-xs block">Secs</span>
              </div>
            </div>
            <Link to="/sale">
              <button className="bg-white text-black px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition transform hover:scale-105">
                Shop Now →
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Flash Sale Products - Image Focused Cards */}
    {/* Flash Sale Products - Image Focused Cards with Full Fit */}
<section className="py-12">
  <div className="container mx-auto px-4">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-gray-900">Flash Sale</h2>
      <Link to="/sale" className="text-yellow-600 text-sm hover:underline">View All →</Link>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {flashSaleProducts.map((product) => (
        <div key={product._id} className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
          {/* Product Image - Full fit without padding */}
          <div className="relative h-64 overflow-hidden bg-gray-100">
            <img 
              src={product.images?.[0] || '/placeholder.jpg'} 
              alt={getProductName(product)} 
              className="w-full h-full object-cover group-hover:scale-110 transition duration-500" 
            />
            <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded transform -rotate-12">-30%</span>
            <button 
              onClick={() => handleToggleWishlist(product)} 
              className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition transform hover:scale-110"
            >
              {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
            </button>
            {/* Quick view overlay on hover */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
              <button 
                onClick={() => navigate(`/product/${product._id}`)} 
                className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-2"
              >
                <FaEye size={14} />
                Quick View
              </button>
            </div>
          </div>
          
          {/* Product Info - Clean and Simple */}
          <div className="p-4">
            <h3 className="font-semibold text-gray-800 line-clamp-1 text-base">{getProductName(product)}</h3>
            <div className="flex items-center mt-1">
              <div className="flex text-yellow-400 text-xs">
                {renderStars(4.5)}
              </div>
              <span className="text-xs text-gray-500 ml-1">(24)</span>
            </div>
            <div className="flex items-center space-x-2 mt-2">
              <span className="text-yellow-600 font-bold text-xl">{(product.price * 0.7).toFixed(2)} Frw</span>
              <span className="text-xs text-gray-400 line-through">{product.price} Frw</span>
            </div>
            
            {/* Action Buttons - Show on hover */}
            <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <button 
                onClick={() => handleAddToCart(product)} 
                className="flex-1 bg-yellow-500 text-black py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center justify-center gap-2"
              >
                <FaShoppingCart size={14} />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>

{/* Featured Products - Image Focused Cards with Full Fit */}
<section className="py-12">
  <div className="container mx-auto px-4">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
      <Link to="/products" className="text-yellow-600 text-sm hover:underline">View All →</Link>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {featuredProducts.map((product) => (
        <div key={product._id} className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
          {/* Product Image - Full fit without padding */}
          <div className="relative h-64 overflow-hidden bg-gray-100">
            <img 
              src={product.images?.[0] || '/placeholder.jpg'} 
              alt={getProductName(product)} 
              className="w-full h-full object-cover group-hover:scale-110 transition duration-500" 
            />
            {product.isService && (
              <span className="absolute top-2 left-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded">Service</span>
            )}
            <button 
              onClick={() => handleToggleWishlist(product)} 
              className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition transform hover:scale-110"
            >
              {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
            </button>
            {/* Quick view overlay on hover */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
              <button 
                onClick={() => navigate(`/product/${product._id}`)} 
                className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-2"
              >
                <FaEye size={14} />
                Quick View
              </button>
            </div>
          </div>
          
          {/* Product Info - Clean and Simple */}
          <div className="p-4">
            <h3 className="font-semibold text-gray-800 line-clamp-1 text-base">{getProductName(product)}</h3>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{getProductDescription(product)}</p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-yellow-600 font-bold text-xl">{product.price} Frw</span>
            </div>
            
            {/* Action Buttons - Show on hover */}
            <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <button 
                onClick={() => handleAddToCart(product)} 
                className="flex-1 bg-yellow-500 text-black py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center justify-center gap-2"
              >
                <FaShoppingCart size={14} />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>

{/* Regular Products Section */}
<section className="py-12 bg-gray-50">
  <div className="container mx-auto px-4">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-gray-900">All Products</h2>
      <Link to="/products" className="text-yellow-600 text-sm hover:underline">View All →</Link>
    </div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {products.map((product) => (
        <div key={product._id} className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
          {/* Product Image - Full fit without padding */}
          <div className="relative h-64 overflow-hidden bg-gray-100">
            <img 
              src={product.images?.[0] || '/placeholder.jpg'} 
              alt={getProductName(product)} 
              className="w-full h-full object-cover group-hover:scale-110 transition duration-500" 
            />
            {product.isService && (
              <span className="absolute top-2 left-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded">Service</span>
            )}
            <button 
              onClick={() => handleToggleWishlist(product)} 
              className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition transform hover:scale-110"
            >
              {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
            </button>
            {/* Quick view overlay on hover */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
              <button 
                onClick={() => navigate(`/product/${product._id}`)} 
                className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-2"
              >
                <FaEye size={14} />
                Quick View
              </button>
            </div>
          </div>
          
          {/* Product Info - Clean and Simple */}
          <div className="p-4">
            <h3 className="font-semibold text-gray-800 line-clamp-1 text-base">{getProductName(product)}</h3>
            <div className="flex items-center mt-1">
              <div className="flex text-yellow-400 text-xs">
                {renderStars(4.5)}
              </div>
              <span className="text-xs text-gray-500 ml-1">({product.reviews?.length || 0})</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-yellow-600 font-bold text-xl">{product.price} Frw</span>
            </div>
            
            {/* Action Buttons - Show on hover */}
            <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <button 
                onClick={() => handleAddToCart(product)} 
                className="flex-1 bg-yellow-500 text-black py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center justify-center gap-2"
              >
                <FaShoppingCart size={14} />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>

      {/* Categories Section */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((category) => (
              <Link 
                key={category.id} 
                to={`/category/${category.name.toLowerCase()}`}
                className="group transform hover:scale-105 transition duration-300"
              >
                <div className="relative rounded-xl overflow-hidden shadow-md hover:shadow-xl">
                  <img 
                    src={category.image || 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=400'} 
                    alt={category.name} 
                    className="w-full h-48 object-cover group-hover:scale-110 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-black/50"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-0 group-hover:-translate-y-2 transition duration-300">
                    <h3 className="font-bold text-lg">{category.name}</h3>
                    <p className="text-sm opacity-90">{category.count || 0} items</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products - Image Focused Cards */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
            <Link to="/products" className="text-yellow-600 text-sm hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <div key={product._id} className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
                {/* Product Image - Large and Prominent */}
                <div className="relative h-56 overflow-hidden bg-gray-100">
                  <img 
                    src={product.images?.[0] || '/placeholder.jpg'} 
                    alt={getProductName(product)} 
                    className="w-full h-full object-contain p-4 group-hover:scale-110 transition duration-500" 
                  />
                  {product.isService && (
                    <span className="absolute top-2 left-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded">Service</span>
                  )}
                  <button 
                    onClick={() => handleToggleWishlist(product)} 
                    className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition transform hover:scale-110"
                  >
                    {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
                  </button>
                </div>
                
                {/* Product Info - Clean and Simple */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 line-clamp-1 text-base">{getProductName(product)}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{getProductDescription(product)}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-yellow-600 font-bold text-xl">{product.price} Frw</span>
                  </div>
                  
                  {/* Action Buttons - Only show on hover */}
                  <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <button 
                      onClick={() => handleAddToCart(product)} 
                      className="flex-1 bg-yellow-500 text-black py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center justify-center gap-2"
                    >
                      <FaShoppingCart size={14} />
                      <span>Add to Cart</span>
                    </button>
                    <button 
                      onClick={() => navigate(`/product/${product._id}`)} 
                      className="bg-gray-800 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-gray-700 transition flex items-center justify-center gap-1"
                    >
                      <FaEye size={14} />
                      <span className="hidden sm:inline">View</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-12 bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-4 text-white">Our Services</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Professional computer repair and IT solutions with warranty
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service, idx) => (
              <div key={service._id || idx} className="bg-gray-800 rounded-xl p-6 text-center hover:shadow-xl transition transform hover:scale-105 duration-300">
                <div className="text-yellow-500 text-4xl mb-4">
                  {serviceIcons[idx % serviceIcons.length]}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white">{getProductName(service)}</h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">{getProductDescription(service)}</p>
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <FaClockIcon className="text-yellow-500" />
                  <span className="text-xs text-gray-400">{service.duration || '1-2 hours'}</span>
                </div>
                <button 
                  onClick={() => handleAddToCart(service)} 
                  className="bg-yellow-500 text-black px-6 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition transform hover:scale-105"
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">What Customers Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, idx) => (
              <div key={idx} className="bg-gray-50 rounded-xl p-6 transform hover:scale-105 transition duration-300">
                <FaQuoteLeft className="text-yellow-500 text-2xl mb-4 opacity-50" />
                <p className="text-gray-600 mb-4 italic line-clamp-3">"{testimonial.comment}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{testimonial.name || testimonial.userName}</h4>
                    <p className="text-xs text-gray-500">{testimonial.location || 'Red Deer, AB'}</p>
                  </div>
                  <div className="flex text-yellow-400 text-sm">{renderStars(testimonial.rating || 5)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;