import React from 'react';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaShoppingCart, FaEye } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { t } = useLanguage();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="relative">
        <img 
          src={product.images?.[0] || '/api/placeholder/400/300'} 
          alt={product.name}
          className="w-full h-48 object-cover"
        />
        {product.isService && (
          <span className="absolute top-2 right-2 bg-dark-yellow text-black text-xs px-2 py-1 rounded-full">
            Service
          </span>
        )}
        {product.stock < 10 && product.stock > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            Only {product.stock} left
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute top-2 left-2 bg-gray-500 text-white text-xs px-2 py-1 rounded-full">
            Out of Stock
          </span>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-2 line-clamp-1">{product.name}</h3>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
          {product.description}
        </p>
        
        <div className="flex justify-between items-center mb-3">
          <span className="text-dark-yellow text-2xl font-bold">
            {product.price.toFixed(2)} Frw
          </span>
          {product.salesCount > 0 && (
            <span className="text-xs text-gray-500">
              {product.salesCount} sold
            </span>
          )}
        </div>
        
        <div className="flex space-x-2">
          <Link 
            to={`/product/${product._id}`}
            className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-white py-2 rounded-lg hover:bg-gray-300 transition flex items-center justify-center"
          >
            <FaEye className="mr-1" size={14} /> View
          </Link>
          <button
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
            className={`flex-1 bg-dark-green text-white py-2 rounded-lg transition flex items-center justify-center ${
              product.stock === 0 
                ? 'opacity-50 cursor-not-allowed' 
                : 'hover:bg-opacity-80'
            }`}
          >
            <FaShoppingCart className="mr-1" size={14} /> {t('addToCart')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;