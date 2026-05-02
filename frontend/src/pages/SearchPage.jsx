import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';
import { FaShoppingCart, FaStar, FaStarHalfAlt, FaSearch } from 'react-icons/fa';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    if (query) {
      searchProducts();
    }
  }, [query]);

  const searchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/products');
      const filtered = res.data.filter(product =>
        product.name?.toLowerCase().includes(query.toLowerCase()) ||
        product.description?.toLowerCase().includes(query.toLowerCase()) ||
        product.category?.toLowerCase().includes(query.toLowerCase())
      );
      setProducts(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Search Results</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Found {products.length} results for "{query}"
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-12 h-12 border-4 border-dark-yellow border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl">
          <FaSearch className="text-6xl text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No products found matching "{query}"</p>
          <Link to="/" className="text-dark-yellow hover:underline mt-2 inline-block">
            Browse all products →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product._id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition group">
              <Link to={`/product/${product._id}`}>
                <img src={product.images?.[0] || '/api/placeholder/300/300'} alt={product.name} className="w-full h-48 object-cover group-hover:scale-105 transition" />
              </Link>
              <div className="p-4">
                <Link to={`/product/${product._id}`}>
                  <h3 className="font-semibold mb-1 hover:text-dark-yellow transition">{product.name}</h3>
                </Link>
                <div className="flex items-center mb-2">
                  <div className="flex text-yellow-400 text-sm">
                    <FaStar /><FaStar /><FaStar /><FaStar /><FaStarHalfAlt />
                  </div>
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
  );
};

export default SearchPage;