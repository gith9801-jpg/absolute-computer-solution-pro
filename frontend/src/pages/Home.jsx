import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const scaleOnHover = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.95 }
};

const cardVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  hover: { y: -8, transition: { duration: 0.3 } }
};

const Home = () => {
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [flashSaleProducts, setFlashSaleProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [wishlist, setWishlist] = useState([]);
  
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
      
  
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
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
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100"
      >
        <div className="text-center">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-gray-600"
          >
            Loading amazing products...
          </motion.p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white"
    >
      
      {/* 3D Hero Slideshow with enhanced animations */}
      <section className="relative h-[500px] md:h-[600px] overflow-hidden perspective-1000">
        <div className="relative w-full h-full">
          <AnimatePresence mode="wait">
            {recentProducts.map((product, index) => (
              index === currentSlide && (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="absolute inset-0 z-10"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent z-10"></div>
                  {product.images?.[0] && (
                    <motion.img 
                      src={product.images[0]} 
                      alt={getProductName(product)} 
                      className="w-full h-full object-cover"
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 8, ease: "linear" }}
                    />
                  )}
                  <div className="absolute inset-0 z-20 flex items-center">
                    <div className="container mx-auto px-4">
                      <motion.div 
                        className="max-w-2xl"
                        initial={{ opacity: 0, x: -80 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                      >
                        <motion.span 
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5 }}
                          className="bg-yellow-500 text-black px-4 py-1 rounded-full text-sm font-semibold mb-4 inline-block"
                        >
                          {product.isService ? 'Professional Service' : 'Hot Deal'}
                        </motion.span>
                        <motion.h1 
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                          className="text-4xl md:text-6xl font-bold text-white mb-4"
                        >
                          {getProductName(product)}
                        </motion.h1>
                        <motion.p 
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.7 }}
                          className="text-xl text-gray-200 mb-6 line-clamp-2"
                        >
                          {getProductDescription(product)}
                        </motion.p>
                        <motion.div 
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.8 }}
                          className="flex items-center space-x-4 mb-8"
                        >
                          <span className="text-3xl font-bold text-yellow-500">{product.price} Frw</span>
                          {product.oldPrice && (
                            <span className="text-lg text-gray-300 line-through">{product.oldPrice} Frw</span>
                          )}
                        </motion.div>
                        <motion.div 
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.9 }}
                          className="flex space-x-4"
                        >
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate(`/product/${product._id}`)}
                            className="bg-yellow-500 text-black px-8 py-3 rounded-lg text-lg font-semibold hover:bg-yellow-600 transition flex items-center space-x-2 shadow-lg"
                          >
                            <span>Shop Now</span>
                            <FaArrowRight />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05, backgroundColor: "white", color: "black" }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleAddToCart(product)}
                            className="border-2 border-white text-white px-8 py-3 rounded-lg text-lg font-semibold transition flex items-center space-x-2"
                          >
                            <FaShoppingCart />
                            <span>Add to Cart</span>
                          </motion.button>
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              )
            ))}
          </AnimatePresence>
        </div>
        
        {/* 3D Navigation Buttons */}
        {recentProducts.length > 1 && (
          <>
            <motion.button 
              whileHover={{ scale: 1.1, backgroundColor: "#eab308" }}
              whileTap={{ scale: 0.9 }}
              onClick={prevSlide} 
              className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 text-gray-800 p-3 rounded-full transition-all duration-300 z-30 shadow-xl"
            >
              <FaChevronLeft size={20} />
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.1, backgroundColor: "#eab308" }}
              whileTap={{ scale: 0.9 }}
              onClick={nextSlide} 
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 text-gray-800 p-3 rounded-full transition-all duration-300 z-30 shadow-xl"
            >
              <FaChevronRight size={20} />
            </motion.button>
            
            {/* 3D Slide Indicators */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-30">
              {recentProducts.map((_, index) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.2 }}
                  onClick={() => setCurrentSlide(index)}
                  className={`h-3 rounded-full transition-all duration-300 ${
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

      {/* Features Strip with animation */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="py-8 border-b border-gray-100"
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: FaTruck, title: "Free Shipping", desc: "On orders 100+" },
              { icon: FaExchangeAlt, title: "Easy Returns", desc: "30-day return policy" },
              { icon: FaCreditCard, title: "Secure Payment", desc: "100% secure" },
              { icon: FaHeadset, title: "24/7 Support", desc: "Expert help" }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ scale: 1.05, y: -5 }}
                className="flex items-center justify-center space-x-3 group cursor-pointer"
              >
                <feature.icon className="text-yellow-500 text-2xl group-hover:scale-110 transition" />
                <div>
                  <p className="font-semibold text-sm">{feature.title}</p>
                  <p className="text-xs text-gray-500">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Flash Sale Banner */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="container mx-auto px-4 mt-8"
      >
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl p-6 text-white shadow-xl"
        >
          <div className="flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center space-x-4">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <FaBolt className="text-3xl" />
              </motion.div>
              <div>
                <span className="text-sm font-semibold">FLASH SALE</span>
                <h3 className="text-xl font-bold">Up to 50% Off</h3>
                <p className="text-sm opacity-90">Limited time offer</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {Object.entries(timeLeft).map(([unit, value], idx) => (
                <React.Fragment key={unit}>
                  <div className="bg-black/30 backdrop-blur rounded-lg p-2 text-center min-w-[65px]">
                    <motion.span 
                      key={value}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="text-2xl font-bold"
                    >
                      {String(value).padStart(2, '0')}
                    </motion.span>
                    <span className="text-xs block">{unit}</span>
                  </div>
                  {idx < 2 && <span className="text-2xl font-bold">:</span>}
                </React.Fragment>
              ))}
            </div>
            <Link to="/sale">
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "white", color: "black" }}
                whileTap={{ scale: 0.95 }}
                className="bg-white text-black px-6 py-2 rounded-lg font-semibold transition"
              >
                Shop Now →
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </motion.section>

      {/* Flash Sale Products - Image Focused Cards */}
      <motion.section 
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        variants={staggerContainer}
        className="py-12"
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-6">
            <motion.h2 variants={fadeInUp} className="text-2xl font-bold text-gray-900">Flash Sale</motion.h2>
            <Link to="/sale" className="text-yellow-600 text-sm hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {flashSaleProducts.map((product, idx) => (
              <motion.div
                key={product._id}
                variants={cardVariants}
                initial="initial"
                animate="animate"
                whileHover="hover"
                transition={{ duration: 0.3 }}
                className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-64 overflow-hidden bg-gray-100">
                  <motion.img 
                    src={product.images?.[0] || '/placeholder.jpg'} 
                    alt={getProductName(product)} 
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                  />
                  <motion.span 
                    initial={{ rotate: -12, x: -20 }}
                    animate={{ rotate: -12 }}
                    className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded"
                  >
                    -30%
                  </motion.span>
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleToggleWishlist(product)} 
                    className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition"
                  >
                    {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
                  </motion.button>
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                    <motion.button 
                      initial={{ y: 20 }}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => navigate(`/product/${product._id}`)} 
                      className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold transform transition-all duration-300 flex items-center gap-2"
                    >
                      <FaEye size={14} />
                      Quick View
                    </motion.button>
                  </div>
                </div>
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
                  <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAddToCart(product)} 
                      className="flex-1 bg-yellow-500 text-black py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center justify-center gap-2"
                    >
                      <FaShoppingCart size={14} />
                      <span>Add to Cart</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Regular Products Section */}
      <motion.section 
        initial="initial"
        whileInView="animate"
        viewport={{ once: true }}
        variants={staggerContainer}
        className="py-12 bg-gray-50"
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-6">
            <motion.h2 variants={fadeInUp} className="text-2xl font-bold text-gray-900">All Products</motion.h2>
            <Link to="/products" className="text-yellow-600 text-sm hover:underline">View All →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product) => (
              <motion.div
                key={product._id}
                variants={cardVariants}
                initial="initial"
                animate="animate"
                whileHover="hover"
                transition={{ duration: 0.3 }}
                className="group bg-white border border-gray-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-64 overflow-hidden bg-gray-100">
                  <motion.img 
                    src={product.images?.[0] || '/placeholder.jpg'} 
                    alt={getProductName(product)} 
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.5 }}
                  />
                  {product.isService && (
                    <span className="absolute top-2 left-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded">Service</span>
                  )}
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleToggleWishlist(product)} 
                    className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition"
                  >
                    {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
                  </motion.button>
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                    <motion.button 
                      initial={{ y: 20 }}
                      whileHover={{ scale: 1.05 }}
                      onClick={() => navigate(`/product/${product._id}`)} 
                      className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold transform transition-all duration-300 flex items-center gap-2"
                    >
                      <FaEye size={14} />
                      Quick View
                    </motion.button>
                  </div>
                </div>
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
                  <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAddToCart(product)} 
                      className="flex-1 bg-yellow-500 text-black py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center justify-center gap-2"
                    >
                      <FaShoppingCart size={14} />
                      <span>Add to Cart</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Services Section */}
      <motion.section 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="py-12 bg-gradient-to-br from-gray-900 to-gray-800"
      >
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl font-bold mb-4 text-white"
            >
              Our Services
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-gray-400 max-w-2xl mx-auto"
            >
              Professional computer repair and IT solutions with warranty
            </motion.p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {services.map((service, idx) => (
              <motion.div
                key={service._id || idx}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -10 }}
                className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 text-center hover:shadow-2xl transition-all duration-300 border border-gray-700"
              >
                <motion.div 
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                  className="text-yellow-500 text-4xl mb-4"
                >
                  {serviceIcons[idx % serviceIcons.length]}
                </motion.div>
                <h3 className="text-xl font-semibold mb-2 text-white">{getProductName(service)}</h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">{getProductDescription(service)}</p>
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <FaClockIcon className="text-yellow-500" />
                  <span className="text-xs text-gray-400">{service.duration || '1-2 hours'}</span>
                </div>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAddToCart(service)} 
                  className="bg-yellow-500 text-black px-6 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition"
                >
                  Book Now
                </motion.button>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

     
    </motion.div>
  );
};

export default Home;