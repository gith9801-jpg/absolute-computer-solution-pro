import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaTrash, FaPlus, FaMinus } from 'react-icons/fa';

const CartModal = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-end">
      <div className="bg-white dark:bg-gray-800 w-full max-w-md h-full shadow-xl">
        <div className="p-4 border-b">
          <h2 className="text-2xl font-bold">{t('cart')}</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <p className="text-center text-gray-500">{t('emptyCart')}</p>
          ) : (
            <div className="space-y-4">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center space-x-4 border-b pb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold">{item.product.name}</h3>
                    <p className="text-dark-yellow">{item.product.price} Frw</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                      className="p-1 bg-gray-200 rounded"
                    >
                      <FaMinus size={12} />
                    </button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                      className="p-1 bg-gray-200 rounded"
                    >
                      <FaPlus size={12} />
                    </button>
                  </div>
                  
                  <button
                    onClick={() => removeFromCart(item.product._id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <FaTrash />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {cart.length > 0 && (
          <div className="border-t p-4">
            <div className="flex justify-between mb-4">
              <span className="font-bold">{t('total')}:</span>
              <span className="text-dark-yellow font-bold">{getCartTotal().toFixed(2)} Frw</span>
            </div>
            <Link to="/checkout">
              <button
                onClick={onClose}
                className="w-full bg-dark-yellow text-black py-2 rounded hover:bg-yellow-600 transition"
              >
                {t('checkout')}
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartModal;