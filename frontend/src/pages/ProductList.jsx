import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import Footer from '../components/Footer';
import { 
  FaShoppingCart, FaStar, FaStarHalfAlt, FaHeart, FaRegHeart, 
  FaFilter, FaTimes, FaSearch, FaArrowLeft, FaArrowRight,
  FaTruck, FaShieldAlt, FaUndo, FaEye, FaCheckCircle,
  FaSortAmountDown, FaSortAmountUp, FaThLarge, FaThList,
  FaSpinner, FaTags, FaFire, FaBolt
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000 });
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [maxPriceLimit, setMaxPriceLimit] = useState(2000);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;
  
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  }, []);

  useEffect(() => {
    filterAndSortProducts();
  }, [products, searchTerm, selectedCategory, priceRange, sortBy, inStockOnly, onSaleOnly]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/products');
      const allProducts = res.data;
      // Filter out services
      const actualProducts = allProducts.filter(p => !p.isService);
      setProducts(actualProducts);
      setFilteredProducts(actualProducts);
      
      // Set max price for range filter
      const maxPrice = Math.max(...actualProducts.map(p => p.price), 1000);
      setMaxPriceLimit(maxPrice);
      setPriceRange({ min: 0, max: maxPrice });
    } catch (err) {
      console.error('Error fetching products:', err);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const filterAndSortProducts = () => {
    let filtered = [...products];

    // Filter by search term
    if (searchTerm.trim() !== '') {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.nameFr && p.nameFr.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.nameRw && p.nameRw.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => 
        p.category && p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filter by price range
    filtered = filtered.filter(p => 
      p.price >= priceRange.min && p.price <= priceRange.max
    );

    // Filter by stock
    if (inStockOnly) {
      filtered = filtered.filter(p => p.stock > 0);
    }

    // Filter by sale
    if (onSaleOnly) {
      filtered = filtered.filter(p => p.oldPrice && p.oldPrice > p.price);
    }

    // Sort products
    switch(sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      default:
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    setFilteredProducts(filtered);
    setCurrentPage(1);
  };

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    addToCart(product);
    toast.success(`${product.name} added to cart!`);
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

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setPriceRange({ min: 0, max: maxPriceLimit });
    setSortBy('newest');
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSearchParams({});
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
    const fullStars = Math.floor(rating || 4.5);
    for (let i = 0; i < fullStars; i++) {
      stars.push(<FaStar key={i} className="text-yellow-500" />);
    }
    return stars;
  };

  // Pagination logic
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner - Single Color */}
      <div className="bg-yellow-500 text-black py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">All Products</h1>
          <p className="text-lg opacity-90">Discover our collection of high-quality computer products</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters - Desktop */}
          <div className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-20">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <FaFilter className="text-yellow-500" />
                  Filters
                </h3>
                <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-600">
                  Clear All
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block font-semibold mb-2 text-gray-700">Search</label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block font-semibold mb-2 text-gray-700">Categories</label>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`w-full text-left px-3 py-2 rounded-lg transition ${selectedCategory === 'all' ? 'bg-yellow-500 text-black' : 'hover:bg-gray-100 text-gray-700'}`}
                  >
                    All Products
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat._id}
                      onClick={() => setSelectedCategory(cat.name.toLowerCase())}
                      className={`w-full text-left px-3 py-2 rounded-lg transition ${selectedCategory === cat.name.toLowerCase() ? 'bg-yellow-500 text-black' : 'hover:bg-gray-100 text-gray-700'}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block font-semibold mb-2 text-gray-700">Price Range</label>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max={maxPriceLimit}
                    value={priceRange.max}
                    onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) })}
                    className="w-full accent-yellow-500"
                  />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{priceRange.min} Frw</span>
                    <span>{priceRange.max} Frw</span>
                  </div>
                </div>
              </div>

              {/* Additional Filters */}
              <div className="mb-6">
                <label className="block font-semibold mb-2 text-gray-700">Features</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="rounded text-yellow-500 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">In Stock Only</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onSaleOnly}
                      onChange={(e) => setOnSaleOnly(e.target.checked)}
                      className="rounded text-yellow-500 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700">On Sale</span>
                  </label>
                </div>
              </div>

              {/* Active Filters Summary */}
              {(searchTerm || selectedCategory !== 'all' || priceRange.max < maxPriceLimit || inStockOnly || onSaleOnly) && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">Active Filters:</p>
                  <div className="flex flex-wrap gap-2">
                    {searchTerm && (
                      <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-xs">
                        Search: {searchTerm}
                        <button onClick={() => setSearchTerm('')}><FaTimes size={10} /></button>
                      </span>
                    )}
                    {selectedCategory !== 'all' && (
                      <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-xs">
                        {selectedCategory}
                        <button onClick={() => setSelectedCategory('all')}><FaTimes size={10} /></button>
                      </span>
                    )}
                    {inStockOnly && (
                      <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-xs">
                        In Stock
                        <button onClick={() => setInStockOnly(false)}><FaTimes size={10} /></button>
                      </span>
                    )}
                    {onSaleOnly && (
                      <span className="inline-flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-xs">
                        On Sale
                        <button onClick={() => setOnSaleOnly(false)}><FaTimes size={10} /></button>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Products Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white rounded-xl shadow-md p-4 mb-6">
              <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center space-x-3">
                  {/* Mobile Filter Button */}
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center space-x-2 px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    <FaFilter />
                    <span>Filters</span>
                  </button>

                  {/* View Toggle */}
                  <div className="flex border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-2 ${viewMode === 'grid' ? 'bg-yellow-500 text-black' : 'hover:bg-gray-100 text-gray-700'}`}
                    >
                      <FaThLarge />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-3 py-2 ${viewMode === 'list' ? 'bg-yellow-500 text-black' : 'hover:bg-gray-100 text-gray-700'}`}
                    >
                      <FaThList />
                    </button>
                  </div>
                </div>

                {/* Sort Dropdown */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:outline-none focus:border-yellow-500 text-gray-700"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>
            </div>

            {/* Results Count */}
            <div className="mb-4 text-gray-600">
              Showing {filteredProducts.length === 0 ? 0 : indexOfFirstProduct + 1} - {Math.min(indexOfLastProduct, filteredProducts.length)} of {filteredProducts.length} products
            </div>

            {/* Products Grid/List View */}
            {currentProducts.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-md">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaSearch className="text-4xl text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">No products found</h3>
                <p className="text-gray-500">Try adjusting your filters or search term</p>
                <button onClick={clearFilters} className="mt-4 bg-yellow-500 text-black px-6 py-2 rounded-lg hover:bg-yellow-600">
                  Clear Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              // Grid View
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentProducts.map((product) => (
                  <div key={product._id} className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300">
                    {/* Product Image */}
                    <div className="relative h-64 overflow-hidden bg-gray-100">
                      <img
                        src={product.images?.[0] || '/placeholder.jpg'}
                        alt={getProductName(product)}
                        className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                      />
                      {product.oldPrice && (
                        <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                          SALE
                        </div>
                      )}
                      <button
                        onClick={() => handleToggleWishlist(product)}
                        className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition"
                      >
                        {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-600" />}
                      </button>
                      {/* Quick View Overlay */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                        <button
                          onClick={() => navigate(`/product/${product._id}`)}
                          className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"
                        >
                          <FaEye size={14} />
                          Quick View
                        </button>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <Link to={`/product/${product._id}`}>
                        <h3 className="font-semibold text-gray-800 line-clamp-1 text-base hover:text-yellow-600 transition">
                          {getProductName(product)}
                        </h3>
                      </Link>
                      <div className="flex items-center mt-1">
                        <div className="flex text-yellow-500 text-xs">
                          {renderStars(4.5)}
                        </div>
                        <span className="text-xs text-gray-500 ml-1">(24)</span>
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-yellow-600 font-bold text-xl">{product.price} Frw</span>
                        {product.oldPrice && (
                          <span className="text-xs text-gray-400 line-through">{product.oldPrice} Frw</span>
                        )}
                      </div>
                      <div className="mt-3">
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="w-full bg-yellow-500 text-black py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center justify-center gap-2"
                        >
                          <FaShoppingCart size={14} />
                          <span>Add to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              // List View
              <div className="space-y-4">
                {currentProducts.map((product) => (
                  <div key={product._id} className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row">
                    <div className="relative w-full md:w-48 h-48 overflow-hidden bg-gray-100">
                      <img
                        src={product.images?.[0] || '/placeholder.jpg'}
                        alt={getProductName(product)}
                        className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                      />
                      {product.oldPrice && (
                        <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                          SALE
                        </div>
                      )}
                    </div>
                    <div className="flex-1 p-4">
                      <Link to={`/product/${product._id}`}>
                        <h3 className="font-semibold text-gray-800 text-lg hover:text-yellow-600 transition">
                          {getProductName(product)}
                        </h3>
                      </Link>
                      <p className="text-gray-600 text-sm mt-1 line-clamp-2">{getProductDescription(product)}</p>
                      <div className="flex items-center mt-2">
                        <div className="flex text-yellow-500 text-xs">
                          {renderStars(4.5)}
                        </div>
                        <span className="text-xs text-gray-500 ml-1">(24 reviews)</span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div>
                          <span className="text-yellow-600 font-bold text-2xl">{product.price} Frw</span>
                          {product.oldPrice && (
                            <span className="text-sm text-gray-400 line-through ml-2">{product.oldPrice} Frw</span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAddToCart(product)}
                            className="bg-yellow-500 text-black px-4 py-2 rounded-lg text-sm font-semibold hover:bg-yellow-600 transition flex items-center gap-2"
                          >
                            <FaShoppingCart size={14} />
                            Add to Cart
                          </button>
                          <button
                            onClick={() => handleToggleWishlist(product)}
                            className="p-2 border rounded-lg hover:border-red-500 transition"
                          >
                            {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-600" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="flex space-x-2">
                  <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700"
                  >
                    <FaArrowLeft />
                  </button>
                  {[...Array(totalPages)].map((_, index) => {
                    // Show limited page numbers
                    if (totalPages <= 7 || index === 0 || index === totalPages - 1 || (index >= currentPage - 2 && index <= currentPage + 2)) {
                      return (
                        <button
                          key={index}
                          onClick={() => paginate(index + 1)}
                          className={`px-4 py-2 rounded-lg transition ${
                            currentPage === index + 1
                              ? 'bg-yellow-500 text-black'
                              : 'border hover:bg-gray-100 text-gray-700'
                          }`}
                        >
                          {index + 1}
                        </button>
                      );
                    } else if (index === currentPage - 3 || index === currentPage + 3) {
                      return <span key={index} className="px-2 py-2">...</span>;
                    }
                    return null;
                  })}
                  <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700"
                  >
                    <FaArrowRight />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductList;