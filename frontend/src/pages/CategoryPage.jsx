import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaShoppingCart, FaStar, FaStarHalfAlt, FaFilter, FaSort, FaTimes, FaHeart, FaRegHeart } from 'react-icons/fa';
import toast from 'react-hot-toast';

const CategoryPage = () => {
  const { categoryName } = useParams();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    sortBy: 'default',
    inStock: false
  });
  const { addToCart } = useCart();
  const { language } = useLanguage();

  useEffect(() => {
    fetchProducts();
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlist(JSON.parse(savedWishlist));
    }
  }, [categoryName]);

  useEffect(() => {
    applyFilters();
  }, [products, filters]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/products');
      let filtered = res.data.filter(p => !p.isService);
      
      if (categoryName) {
        filtered = res.data.filter(product => 
          product.category?.toLowerCase().includes(categoryName.toLowerCase()) ||
          product.name?.toLowerCase().includes(categoryName.toLowerCase())
        );
      }
      
      setProducts(filtered);
      setFilteredProducts(filtered);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...products];

    if (filters.minPrice) {
      result = result.filter(p => p.price >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      result = result.filter(p => p.price <= parseFloat(filters.maxPrice));
    }
    if (filters.inStock) {
      result = result.filter(p => p.stock > 0);
    }

    switch (filters.sortBy) {
      case 'price_low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name_asc':
        result.sort((a, b) => a.name?.localeCompare(b.name));
        break;
      default:
        break;
    }

    setFilteredProducts(result);
  };

  const resetFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      sortBy: 'default',
      inStock: false
    });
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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="inline-block w-12 h-12 border-4 border-dark-yellow border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-600">Loading products...</p>
      </div>
    );
  }

  const categoryTitle = categoryName ? categoryName.charAt(0).toUpperCase() + categoryName.slice(1) : 'Products';

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">{categoryTitle}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="hidden lg:block">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-24">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Filters</h3>
              <button onClick={resetFilters} className="text-sm text-dark-yellow hover:underline">Reset All</button>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-3">Price Range</h4>
              <div className="space-y-3">
                <input type="number" placeholder="Min Price" value={filters.minPrice} onChange={(e) => setFilters({...filters, minPrice: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
                <input type="number" placeholder="Max Price" value={filters.maxPrice} onChange={(e) => setFilters({...filters, maxPrice: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-semibold mb-3">Sort By</h4>
              <select value={filters.sortBy} onChange={(e) => setFilters({...filters, sortBy: e.target.value})} className="w-full px-3 py-2 border rounded-lg">
                <option value="default">Default</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>

            <div className="mb-6">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" checked={filters.inStock} onChange={(e) => setFilters({...filters, inStock: e.target.checked})} className="w-4 h-4 text-dark-yellow" />
                <span className="text-sm">In Stock Only</span>
              </label>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          <button onClick={() => setShowFilters(true)} className="lg:hidden w-full bg-white dark:bg-gray-800 px-4 py-2 rounded-lg shadow flex items-center justify-center space-x-2 mb-4">
            <FaFilter /> <span>Filter & Sort</span>
          </button>

          <div className="mb-4 text-gray-600">Found {filteredProducts.length} products</div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl">
              <p className="text-gray-500">No products found in this category.</p>
              <Link to="/" className="text-dark-yellow hover:underline mt-2 inline-block">Browse all products →</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <div key={product._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition group">
                  <Link to={`/product/${product._id}`}>
                    <div className="relative overflow-hidden">
                      <img src={product.images?.[0] || '/placeholder.jpg'} alt={getProductName(product)} className="w-full h-48 object-cover group-hover:scale-105 transition duration-300" />
                      <button onClick={(e) => { e.preventDefault(); handleToggleWishlist(product); }} className="absolute top-2 right-2 bg-white/80 p-1.5 rounded-full hover:bg-white transition">
                        {wishlist.includes(product._id) ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
                      </button>
                    </div>
                  </Link>
                  <div className="p-4">
                    <Link to={`/product/${product._id}`}>
                      <h3 className="font-semibold mb-1 hover:text-dark-yellow transition line-clamp-1">{getProductName(product)}</h3>
                    </Link>
                    <div className="flex items-center mb-2">
                      <div className="flex text-yellow-400 text-sm">
                        <FaStar /><FaStar /><FaStar /><FaStar /><FaStarHalfAlt />
                      </div>
                      <span className="text-xs text-gray-500 ml-2">({product.reviews?.length || 0})</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-dark-yellow font-bold text-xl">{product.price} Frw</span>
                      <button onClick={() => addToCart(product)} className="bg-dark-green text-white p-2 rounded-full hover:bg-opacity-80 transition">
                        <FaShoppingCart size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {showFilters && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden">
          <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Filters</h3>
              <button onClick={() => setShowFilters(false)} className="p-2"><FaTimes /></button>
            </div>
            <div className="mb-6"><h4 className="font-semibold mb-3">Price Range</h4><div className="space-y-3"><input type="number" placeholder="Min Price" value={filters.minPrice} onChange={(e) => setFilters({...filters, minPrice: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /><input type="number" placeholder="Max Price" value={filters.maxPrice} onChange={(e) => setFilters({...filters, maxPrice: e.target.value})} className="w-full px-3 py-2 border rounded-lg" /></div></div>
            <div className="mb-6"><h4 className="font-semibold mb-3">Sort By</h4><select value={filters.sortBy} onChange={(e) => setFilters({...filters, sortBy: e.target.value})} className="w-full px-3 py-2 border rounded-lg"><option value="default">Default</option><option value="price_low">Price: Low to High</option><option value="price_high">Price: High to Low</option><option value="name_asc">Name: A to Z</option></select></div>
            <div className="mb-6"><label className="flex items-center space-x-3"><input type="checkbox" checked={filters.inStock} onChange={(e) => setFilters({...filters, inStock: e.target.checked})} className="w-4 h-4" /><span>In Stock Only</span></label></div>
            <div className="flex space-x-3"><button onClick={resetFilters} className="flex-1 px-4 py-2 border border-dark-yellow text-dark-yellow rounded-full">Reset</button><button onClick={() => setShowFilters(false)} className="flex-1 bg-dark-yellow text-black px-4 py-2 rounded-full">Apply</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryPage;