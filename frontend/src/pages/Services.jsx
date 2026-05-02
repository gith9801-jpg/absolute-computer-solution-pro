// frontend/src/pages/Services.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  FaShieldVirus, FaDownload, FaDatabase, FaPrint, FaMobileAlt, 
  FaHdd, FaBatteryFull, FaMicrochip, FaKeyboard, FaDesktop, 
  FaTint, FaGamepad, FaTruck, FaHome, FaExchangeAlt, 
  FaConciergeBell, FaWifi, FaBroom, FaShoppingCart, FaTimes,
  FaClock, FaShieldAlt, FaUserTie, FaMoneyBillWave, FaCheckCircle,
  FaStar, FaStarHalfAlt, FaPhone, FaMapMarkerAlt, FaEnvelope,
  FaWhatsapp, FaInfoCircle, FaCalendarAlt, FaTools, FaAward,
  FaSpinner
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const Services = () => {
  const { addToCart } = useCart();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  // Icon mapping for services
  const serviceIcons = [
    <FaShieldVirus />, <FaDownload />, <FaDatabase />, <FaPrint />, 
    <FaMobileAlt />, <FaHdd />, <FaBatteryFull />, <FaMicrochip />, 
    <FaKeyboard />, <FaDesktop />, <FaTint />, <FaGamepad />, 
    <FaTruck />, <FaHome />, <FaExchangeAlt />, <FaConciergeBell />, 
    <FaWifi />, <FaBroom />
  ];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      // Fetch services from database (products with isService = true or category = 'service')
      const response = await axios.get('/products');
      const allProducts = response.data;
      const serviceItems = allProducts.filter(p => p.isService === true || p.category === 'service');
      setServices(serviceItems);
    } catch (err) {
      console.error('Error fetching services:', err);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const getServiceName = (service) => {
    if (language === 'fr' && service.nameFr) return service.nameFr;
    if (language === 'rw' && service.nameRw) return service.nameRw;
    return service.name;
  };

  const getServiceDescription = (service) => {
    if (language === 'fr' && service.descriptionFr) return service.descriptionFr;
    if (language === 'rw' && service.descriptionRw) return service.descriptionRw;
    return service.description;
  };

  const getServiceLongDescription = (service) => {
    if (language === 'fr' && service.longDescriptionFr) return service.longDescriptionFr;
    if (language === 'rw' && service.longDescriptionRw) return service.longDescriptionRw;
    return service.longDescription || service.description;
  };

  const handleViewDetails = (service) => {
    setSelectedService(service);
    setShowModal(true);
  };

  const handleBookNow = async (service) => {
    if (!user) {
      toast.error('Please login to book services');
      window.location.href = '/login';
      return;
    }
    
    setBookingLoading(true);
    const success = await addToCart(service, 1, 'service');
    setBookingLoading(false);
    if (success) {
      setShowModal(false);
      toast.success(`${getServiceName(service)} booked successfully!`);
    }
  };

  const handleWhatsAppInquiry = (service) => {
    const message = `Hello, I'm interested in ${getServiceName(service)} service. Can you provide more information?`;
    const whatsappUrl = `https://wa.me/14033062405?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(<FaStar key={i} className="text-yellow-400" />);
      } else if (i - 0.5 === rating) {
        stars.push(<FaStarHalfAlt key={i} className="text-yellow-400" />);
      } else {
        stars.push(<FaStar key={i} className="text-gray-300" />);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-dark-yellow mx-auto mb-4" />
          <p className="text-gray-600">Loading services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-dark-green dark:text-white mb-4">
          Our Professional Services
        </h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Comprehensive computer and IT solutions tailored to your needs.
          All services come with a satisfaction guarantee and free cleaning.
        </p>
      </div>

      {/* Contact Info Banner */}
      <div className="bg-gradient-to-r from-dark-green to-green-700 rounded-2xl p-6 mb-10 text-white">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-4">
            <FaPhone className="text-dark-yellow text-2xl" />
            <div>
              <p className="text-lg font-semibold">Call us: <strong>403-306-2405</strong></p>
              <p className="text-sm opacity-90">(Carlos Perez, Owner)</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <FaMapMarkerAlt className="text-dark-yellow text-2xl" />
            <p className="text-sm">107, 4781 49th Street Red Deer, AB</p>
          </div>
          <a href="https://wa.me/14033062405" target="_blank" rel="noopener noreferrer" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-full flex items-center space-x-2 transition">
            <FaWhatsapp />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Services Grid - From Database */}
      {services.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-2xl">
          <FaTools className="text-5xl text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Services Available</h3>
          <p className="text-gray-500">Please check back later for our professional services.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {services.map((service, idx) => (
            <div key={service._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group">
              <div className="p-6">
                <div className="text-dark-yellow text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {serviceIcons[idx % serviceIcons.length]}
                </div>
                <h3 className="text-xl font-semibold mb-2">{getServiceName(service)}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                  {getServiceDescription(service)}
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-500 mb-4">
                  <FaClock className="text-dark-yellow" />
                  <span>{service.duration || '1-2 hours'}</span>
                  <span className="mx-1">•</span>
                  <FaShieldAlt className="text-dark-yellow" />
                  <span>{service.warranty || '30-day warranty'}</span>
                </div>
                <div className="flex justify-between items-center">
                  {service.isFree ? (
                    <span className="text-green-500 font-bold text-lg">FREE</span>
                  ) : (
                    <div>
                      <span className="text-dark-yellow font-bold text-xl">{service.price} Frw</span>
                    </div>
                  )}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleViewDetails(service)}
                      className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-white px-3 py-2 rounded-full hover:bg-gray-300 transition flex items-center space-x-1 text-sm"
                    >
                      <FaInfoCircle size={14} />
                      <span>Details</span>
                    </button>
                    <button
                      onClick={() => handleBookNow(service)}
                      disabled={bookingLoading}
                      className="bg-dark-green text-white px-4 py-2 rounded-full hover:bg-opacity-80 transition flex items-center space-x-2 disabled:opacity-50"
                    >
                      <FaShoppingCart size={14} />
                      <span className="text-sm">Book Now</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Service Details Modal */}
      {showModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 p-4 flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="text-dark-yellow text-3xl">
                  {serviceIcons[services.findIndex(s => s._id === selectedService._id) % serviceIcons.length]}
                </div>
                <h2 className="text-2xl font-bold">{getServiceName(selectedService)}</h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition"
              >
                <FaTimes size={24} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Price & Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-dark-green text-white rounded-xl p-4 text-center">
                  {selectedService.isFree ? (
                    <>
                      <FaMoneyBillWave className="text-2xl mx-auto mb-2 text-dark-yellow" />
                      <p className="text-sm">Price</p>
                      <p className="text-2xl font-bold text-dark-yellow">FREE</p>
                    </>
                  ) : (
                    <>
                      <FaMoneyBillWave className="text-2xl mx-auto mb-2 text-dark-yellow" />
                      <p className="text-sm">Price</p>
                      <p className="text-2xl font-bold text-dark-yellow">{selectedService.price} Frw</p>
                    </>
                  )}
                </div>
                <div className="bg-dark-green text-white rounded-xl p-4 text-center">
                  <FaClock className="text-2xl mx-auto mb-2 text-dark-yellow" />
                  <p className="text-sm">Duration</p>
                  <p className="text-xl font-semibold">{selectedService.duration || '1-2 hours'}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold mb-2 flex items-center">
                  <FaInfoCircle className="mr-2 text-dark-yellow" /> Service Description
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {getServiceLongDescription(selectedService)}
                </p>
              </div>

              {/* What's Included */}
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center">
                  <FaTools className="mr-2 text-dark-yellow" /> What's Included
                </h3>
                <ul className="space-y-2">
                  <li className="flex items-center text-sm">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    Professional service by certified technicians
                  </li>
                  <li className="flex items-center text-sm">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    {selectedService.warranty || '30-day'} warranty on all work
                  </li>
                  <li className="flex items-center text-sm">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    Free system cleaning with service
                  </li>
                  <li className="flex items-center text-sm">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    Priority support for 30 days
                  </li>
                </ul>
              </div>

              {/* Why Choose Us */}
              <div>
                <h3 className="text-lg font-semibold mb-3 flex items-center">
                  <FaAward className="mr-2 text-dark-yellow" /> Why Choose Us
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center text-sm">
                    <FaUserTie className="text-dark-yellow mr-2" />
                    Certified Experts
                  </div>
                  <div className="flex items-center text-sm">
                    <FaShieldAlt className="text-dark-yellow mr-2" />
                    Guaranteed Quality
                  </div>
                  <div className="flex items-center text-sm">
                    <FaClock className="text-dark-yellow mr-2" />
                    Same-Day Service
                  </div>
                  <div className="flex items-center text-sm">
                    <FaCheckCircle className="text-dark-yellow mr-2" />
                    Satisfaction Guaranteed
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={() => handleBookNow(selectedService)}
                  disabled={bookingLoading}
                  className="flex-1 bg-dark-yellow text-black py-3 rounded-full font-semibold hover:bg-yellow-600 transition flex items-center justify-center space-x-2"
                >
                  <FaShoppingCart />
                  <span>Book Now</span>
                </button>
                <button
                  onClick={() => handleWhatsAppInquiry(selectedService)}
                  className="flex-1 bg-green-600 text-white py-3 rounded-full font-semibold hover:bg-green-700 transition flex items-center justify-center space-x-2"
                >
                  <FaWhatsapp />
                  <span>Inquire on WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Special Offer Banner */}
      {/* <div className="bg-gradient-to-r from-dark-yellow to-yellow-600 rounded-2xl p-8 text-black mb-10">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">🎁 Special Package Deal!</h2>
            <p className="text-lg">Get any 3 services for just $199 - Save up to 40%!</p>
            <p className="text-sm mt-1">Plus FREE system cleaning with every service package</p>
          </div>
          <Link to="/contact">
            <button className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition">
              Contact Us Today
            </button>
          </Link>
        </div>
      </div> */}

      {/* Why Choose Us */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6 bg-dark-green rounded-2xl text-white hover:shadow-xl transition">
          <div className="text-dark-yellow text-3xl mb-2 flex justify-center"><FaUserTie /></div>
          <h3 className="font-semibold mb-2">Certified Technicians</h3>
          <p className="text-sm opacity-90">All our technicians are industry certified with years of experience</p>
        </div>
        <div className="text-center p-6 bg-dark-green rounded-2xl text-white hover:shadow-xl transition">
          <div className="text-dark-yellow text-3xl mb-2 flex justify-center"><FaClock /></div>
          <h3 className="font-semibold mb-2">Same-Day Service</h3>
          <p className="text-sm opacity-90">Most repairs completed within 24 hours of booking</p>
        </div>
        <div className="text-center p-6 bg-dark-green rounded-2xl text-white hover:shadow-xl transition">
          <div className="text-dark-yellow text-3xl mb-2 flex justify-center"><FaShieldAlt /></div>
          <h3 className="font-semibold mb-2">Warranty Included</h3>
          <p className="text-sm opacity-90">90-day warranty on all services and parts</p>
        </div>
      </div>
    </div>
  );
};

export default Services;