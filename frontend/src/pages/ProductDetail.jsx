import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  FaShoppingCart, FaStar, FaStarHalfAlt, FaTruck, FaShieldAlt, 
  FaUndo, FaCheck, FaHeart, FaRegHeart, FaMinus, FaPlus, 
  FaShare, FaWhatsapp, FaFacebook, FaTwitter, FaCopy,
  FaArrowLeft, FaArrowRight, FaCamera, FaCheckCircle
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [wishlist, setWishlist] = useState([]);
  const [zoomed, setZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showAddedToCart, setShowAddedToCart] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { language } = useLanguage();

  useEffect(() => {
    fetchProduct();
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await axios.get(`/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Product not found');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please login to add items to cart');
      window.location.href = '/login';
      return;
    }
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setShowAddedToCart(true);
    setTimeout(() => setShowAddedToCart(false), 3000);
    toast.success(`Added ${quantity} item(s) to cart!`);
  };

  const handleToggleWishlist = () => {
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

  const handleMouseMove = (e) => {
    if (zoomed) {
      const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - left) / width) * 100;
      const y = ((e.clientY - top) / height) * 100;
      setMousePosition({ x, y });
    }
  };

  const handleShare = (platform) => {
    const url = window.location.href;
    const title = product.name;
    
    switch(platform) {
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(title + ' - ' + url)}`, '_blank');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
        break;
      case 'copy':
        navigator.clipboard.writeText(url);
        toast.success('Link copied to clipboard!');
        break;
    }
    setShowShareMenu(false);
  };

  const getProductName = () => {
    if (language === 'fr' && product?.nameFr) return product.nameFr;
    if (language === 'rw' && product?.nameRw) return product.nameRw;
    return product?.name;
  };

  const getProductDescription = () => {
    if (language === 'fr' && product?.descriptionFr) return product.descriptionFr;
    if (language === 'rw' && product?.descriptionRw) return product.descriptionRw;
    return product?.description;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 bg-yellow-500 rounded-full animate-pulse"></div>
            </div>
          </div>
          <p className="mt-4 text-gray-600 font-semibold">Loading amazing product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center transform hover:scale-105 transition duration-300">
          <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <FaCamera className="text-5xl text-gray-400" />
          </div>
          <p className="text-gray-500 text-lg">Product not found</p>
          <Link to="/" className="inline-block mt-4 bg-yellow-500 text-black px-6 py-3 rounded-lg font-semibold hover:bg-yellow-600 transition transform hover:scale-105">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images || [];
  const mainImage = images[selectedImage] || '/placeholder.jpg';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      {/* Added to Cart Notification */}
      {showAddedToCart && (
        <div className="fixed top-20 right-4 z-50 animate-slide-in-right">
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3">
            <FaCheckCircle className="text-xl" />
            <span>Added to cart successfully!</span>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-yellow-600 transition">Home</Link>
            <span>/</span>
            <Link to="/products" className="hover:text-yellow-600 transition">Products</Link>
            <span>/</span>
            <span className="text-gray-800 font-semibold">{getProductName()}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images - 3D with Zoom Effect */}
          <div className="perspective-1000">
            <div 
              className={`relative bg-white rounded-2xl overflow-hidden shadow-2xl transition-all duration-500 ${zoomed ? 'cursor-zoom-out scale-105' : 'cursor-zoom-in hover:shadow-3xl'}`}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setZoomed(true)}
              onMouseLeave={() => setZoomed(false)}
            >
              <div className="relative overflow-hidden" style={{ height: '500px' }}>
                <img 
                  src={mainImage} 
                  alt={getProductName()} 
                  className={`w-full h-full object-cover transition-all duration-300 ${zoomed ? 'scale-150' : 'scale-100'}`}
                  style={zoomed ? {
                    transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                    transform: 'scale(2)'
                  } : {}}
                />
              </div>
              
              {/* Sale Badge */}
              {product.oldPrice && (
                <div className="absolute top-4 left-4 z-10">
                  <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold transform -rotate-12 animate-pulse">
                    SALE {Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}% OFF
                  </div>
                </div>
              )}
              
              {/* Stock Badge */}
              <div className="absolute top-4 right-4 z-10">
                {product.stock > 0 ? (
                  <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center space-x-1">
                    <FaCheck size={12} />
                    <span>In Stock</span>
                  </div>
                ) : (
                  <div className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                    Out of Stock
                  </div>
                )}
              </div>
            </div>

            {/* Thumbnail Gallery - 3D Carousel */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3 mt-4">
                {images.map((img, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setSelectedImage(idx)} 
                    className={`relative rounded-xl overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-xl ${
                      selectedImage === idx 
                        ? 'ring-2 ring-yellow-500 shadow-lg scale-105' 
                        : 'ring-1 ring-gray-200'
                    }`}
                  >
                    <img 
                      src={img} 
                      alt={`View ${idx + 1}`} 
                      className="w-full h-24 object-cover"
                    />
                    {selectedImage === idx && (
                      <div className="absolute inset-0 bg-yellow-500/20"></div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info - 3D Card Effect */}
          <div className="transform transition-all duration-500 hover:translate-y-[-5px]">
            <div className="bg-white rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
              {/* Title and Rating */}
              <h1 className="text-3xl font-bold text-gray-900 mb-3">{getProductName()}</h1>
              
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400 text-lg">
                  <FaStar /><FaStar /><FaStar /><FaStar /><FaStarHalfAlt />
                </div>
                <span className="text-gray-500 ml-2">(128 reviews)</span>
                <div className="ml-4 flex items-center text-green-600">
                  <FaCheckCircle className="mr-1" />
                  <span className="text-sm">Verified Seller</span>
                </div>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline space-x-3">
                  <span className="text-4xl font-bold text-yellow-600">{product.price} Frw</span>
                  {product.oldPrice && (
                    <>
                      <span className="text-xl text-gray-400 line-through">{product.oldPrice} Frw</span>
                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-semibold">
                        Save {(product.oldPrice - product.price).toFixed(2)} Frw
                      </span>
                    </>
                  )}
                </div>
                {product.isService && (
                  <p className="text-sm text-gray-500 mt-1">*Price includes all taxes and fees</p>
                )}
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">{getProductDescription()}</p>
              </div>

              {/* Product Specs if available */}
              {product.specs && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Specifications</h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                    {product.specs.map((spec, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-600">{spec.label}:</span>
                        <span className="font-semibold text-gray-800">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector - 3D Buttons */}
              {!product.isService && (
                <div className="mb-6">
                  <label className="block font-semibold text-gray-900 mb-2">Quantity</label>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))} 
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 transition transform hover:scale-110"
                      >
                        <FaMinus size={12} />
                      </button>
                      <span className="w-16 text-center font-semibold">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)} 
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 transition transform hover:scale-110"
                      >
                        <FaPlus size={12} />
                      </button>
                    </div>
                    <span className="text-sm text-gray-500">{product.stock} units available</span>
                  </div>
                </div>
              )}

              {/* Action Buttons - 3D Effect */}
              <div className="flex space-x-4 mb-6">
                <button 
                  onClick={handleAddToCart} 
                  className="flex-1 bg-yellow-500 text-black py-3 rounded-lg font-semibold hover:bg-yellow-600 transition-all duration-300 transform hover:scale-105 hover:shadow-lg flex items-center justify-center space-x-2 group"
                >
                  <FaShoppingCart className="group-hover:rotate-[-10deg] transition" />
                  <span>{product.isService ? 'Book Now' : 'Add to Cart'}</span>
                </button>
                <button 
                  onClick={handleToggleWishlist} 
                  className="px-4 py-3 border-2 border-gray-200 rounded-lg hover:border-red-500 transition-all duration-300 transform hover:scale-110 hover:shadow-lg group"
                >
                  {wishlist.includes(product._id) ? 
                    <FaHeart className="text-red-500 text-xl animate-pulse" /> : 
                    <FaRegHeart className="text-xl group-hover:text-red-500 transition" />
                  }
                </button>
                <div className="relative">
                  <button 
                    onClick={() => setShowShareMenu(!showShareMenu)} 
                    className="px-4 py-3 border-2 border-gray-200 rounded-lg hover:border-blue-500 transition-all duration-300 transform hover:scale-110"
                  >
                    <FaShare className="text-xl" />
                  </button>
                  
                  {/* Share Menu */}
                  {showShareMenu && (
                    <div className="absolute right-0 mt-2 bg-white rounded-lg shadow-xl border p-2 z-20 animate-fade-in">
                      <button onClick={() => handleShare('whatsapp')} className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-100 rounded w-full">
                        <FaWhatsapp className="text-green-500" />
                        <span>WhatsApp</span>
                      </button>
                      <button onClick={() => handleShare('facebook')} className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-100 rounded w-full">
                        <FaFacebook className="text-blue-600" />
                        <span>Facebook</span>
                      </button>
                      <button onClick={() => handleShare('twitter')} className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-100 rounded w-full">
                        <FaTwitter className="text-blue-400" />
                        <span>Twitter</span>
                      </button>
                      <button onClick={() => handleShare('copy')} className="flex items-center space-x-2 px-4 py-2 hover:bg-gray-100 rounded w-full">
                        <FaCopy className="text-gray-600" />
                        <span>Copy Link</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Shipping Info - 3D Cards */}
              <div className="border-t pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg transform hover:scale-105 transition duration-300">
                    <FaTruck className="text-yellow-500 text-2xl" />
                    <div>
                      <p className="font-semibold text-sm">Free Shipping</p>
                      <p className="text-xs text-gray-500">On orders 100+ Frw</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg transform hover:scale-105 transition duration-300">
                    <FaShieldAlt className="text-yellow-500 text-2xl" />
                    <div>
                      <p className="font-semibold text-sm">2-Year Warranty</p>
                      <p className="text-xs text-gray-500">On all products</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg transform hover:scale-105 transition duration-300">
                    <FaUndo className="text-yellow-500 text-2xl" />
                    <div>
                      <p className="font-semibold text-sm">Easy Returns</p>
                      <p className="text-xs text-gray-500">30-day guarantee</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section - 3D Carousel */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">You Might Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* Add related products here */}
          </div>
        </div>
      </div>

      {/* Add custom animations */}
      <style jsx>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
        .hover\:shadow-3xl:hover {
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
      `}</style>
    </div>
  );
};

export default ProductDetail;