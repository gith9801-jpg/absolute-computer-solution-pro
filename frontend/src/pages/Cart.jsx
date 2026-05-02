import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  FaTrash, FaPlus, FaMinus, FaShoppingCart, FaArrowLeft, 
  FaCreditCard, FaTruck, FaShieldAlt, FaCalendarCheck, 
  FaBox, FaInfoCircle
} from 'react-icons/fa';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart, getServices, getProducts } = useCart();
  const { t, language } = useLanguage();

  const content = {
    en: { 
      title: 'Shopping Cart', 
      empty: 'Your cart is empty', 
      startShopping: 'Start Shopping', 
      price: 'Price', 
      quantity: 'Quantity', 
      total: 'Total', 
      remove: 'Remove', 
      clearCart: 'Clear Cart', 
      continueShopping: 'Continue Shopping', 
      checkout: 'Proceed to Checkout', 
      subtotal: 'Subtotal', 
      shipping: 'Shipping', 
      grandTotal: 'Grand Total', 
      freeShipping: 'Free Shipping', 
      secureCheckout: 'Secure Checkout', 
      guarantee: '30-Day Money Back Guarantee',
      serviceBooking: 'Service Bookings',
      productItem: 'Products',
      quantityFixed: '1 Booking',
      bookAnotherService: 'Book Another Service',
      continueShoppingProducts: 'Continue Shopping',
      servicesInCart: 'services in cart',
      productsInCart: 'products in cart',
      note: 'Note: Each service is booked as a single appointment. You can book multiple different services.'
    },
    fr: { 
      title: 'Panier', 
      empty: 'Votre panier est vide', 
      startShopping: 'Commencer les achats',
      price: 'Prix', 
      quantity: 'Quantité', 
      total: 'Total', 
      remove: 'Retirer', 
      clearCart: 'Vider le panier', 
      continueShopping: 'Continuer', 
      checkout: 'Passer à la caisse', 
      subtotal: 'Sous-total', 
      shipping: 'Livraison', 
      grandTotal: 'Total', 
      freeShipping: 'Livraison gratuite', 
      secureCheckout: 'Paiement sécurisé', 
      guarantee: 'Garantie 30 jours',
      serviceBooking: 'Réservations de services',
      productItem: 'Produits',
      quantityFixed: '1 Réservation',
      bookAnotherService: 'Réserver un autre service',
      continueShoppingProducts: 'Continuer les achats',
      servicesInCart: 'services dans le panier',
      productsInCart: 'produits dans le panier',
      note: 'Remarque : Chaque service est réservé comme un seul rendez-vous. Vous pouvez réserver plusieurs services différents.'
    },
    rw: { 
      title: 'Igikapu', 
      empty: 'Igikapu cyawe ni ubusa', 
      startShopping: 'Tangira kugura',
      price: 'Igiciro', 
      quantity: 'Ingano', 
      total: 'Igiteranyo', 
      remove: 'Kuraho', 
      clearCart: 'Hanagura', 
      continueShopping: 'Komeza', 
      checkout: 'Kwishyura', 
      subtotal: 'Igiteranyo', 
      shipping: 'Kohereza', 
      grandTotal: 'Igiteranyo rusange', 
      freeShipping: 'Kohereza kubuntu', 
      secureCheckout: 'Kwishyura neza', 
      guarantee: 'Ingwate y\'iminsi 30',
      serviceBooking: 'Serivisi zateguwe',
      productItem: 'Ibicuruzwa',
      quantityFixed: '1 Guteraniro',
      bookAnotherService: 'Tegura izindi serivisi',
      continueShoppingProducts: 'Komeza kugura',
      servicesInCart: 'serivisi mu gikapu',
      productsInCart: 'ibicuruzwa mu gikapu',
      note: 'Icyitonderwa: Buri serivisi itegurwa nk\'umunsi umwe. Urashobora gutegura serivisi zitandukanye.'
    }
  };

  const text = content[language] || content.en;
  const services = getServices();
  const products = getProducts();
  const shippingCost = getCartTotal() > 100 ? 0 : 9.99;
  const grandTotal = getCartTotal() + shippingCost;

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-full w-32 h-32 flex items-center justify-center mx-auto mb-6">
            <FaShoppingCart className="text-5xl text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">{text.empty}</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Looks like you haven't added any items to your cart yet.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/services">
              <button className="bg-dark-yellow text-black px-8 py-3 rounded-full font-semibold hover:bg-yellow-600 transition">
                Browse Services
              </button>
            </Link>
            <Link to="/">
              <button className="border border-dark-yellow text-dark-yellow px-8 py-3 rounded-full font-semibold hover:bg-dark-yellow hover:text-black transition">
                Shop Products
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <h1 className="text-2xl md:text-3xl font-bold mb-8">{text.title}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
            
            {/* Services Section - Multiple different services allowed */}
            {services.length > 0 && (
              <>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border-b dark:border-gray-700">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center space-x-2">
                      <FaCalendarCheck className="text-dark-yellow text-xl" />
                      <h3 className="font-semibold text-lg">{text.serviceBooking}</h3>
                      <span className="text-xs bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded-full">
                        {services.length} {text.servicesInCart}
                      </span>
                    </div>
                    <Link to="/services">
                      <button className="text-sm text-dark-yellow hover:underline flex items-center space-x-1">
                        <FaCalendarCheck size={12} />
                        <span>{text.bookAnotherService}</span>
                      </button>
                    </Link>
                  </div>
                </div>
                
                {services.map((item, idx) => (
                  <div key={`service-${idx}`} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition border-b dark:border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      <div className="md:col-span-6 flex items-center space-x-4">
                        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                          {item.product.icon || <FaCalendarCheck className="text-dark-yellow text-2xl" />}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.product.name}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">{item.product.description}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                              Service Booking
                            </span>
                            {item.product.duration && (
                              <span className="text-xs text-gray-500 flex items-center space-x-1">
                                <FaCalendarCheck size={10} /> <span>{item.product.duration}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="md:col-span-2 text-center">
                        <span className="text-dark-yellow font-bold text-lg">{item.product.price} Frw</span>
                      </div>
                      
                      <div className="md:col-span-2 text-center">
                        <div className="flex items-center justify-center">
                          <span className="px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-full text-sm flex items-center space-x-1">
                            <FaInfoCircle size={12} className="text-blue-500" />
                            <span>{text.quantityFixed}</span>
                          </span>
                        </div>
                      </div>
                      
                      <div className="md:col-span-2 flex justify-end items-center">
                        <button onClick={() => removeFromCart(item.product._id, 'service')} 
                                className="text-red-500 hover:text-red-700 transition p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* Products Section - Can have quantity */}
            {products.length > 0 && (
              <>
                <div className="p-4 bg-green-50 dark:bg-green-900/20 border-b dark:border-gray-700">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center space-x-2">
                      <FaBox className="text-dark-yellow text-xl" />
                      <h3 className="font-semibold text-lg">{text.productItem}</h3>
                      <span className="text-xs bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200 px-2 py-0.5 rounded-full">
                        {products.length} {text.productsInCart}
                      </span>
                    </div>
                    <Link to="/">
                      <button className="text-sm text-dark-yellow hover:underline flex items-center space-x-1">
                        <FaShoppingCart size={12} />
                        <span>{text.continueShoppingProducts}</span>
                      </button>
                    </Link>
                  </div>
                </div>
                
                <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 dark:bg-gray-700 font-semibold text-sm">
                  <div className="col-span-5">{text.productItem}</div>
                  <div className="col-span-2 text-center">{text.price}</div>
                  <div className="col-span-3 text-center">{text.quantity}</div>
                  <div className="col-span-2 text-center">{text.total}</div>
                </div>
                
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {products.map((item, idx) => (
                    <div key={`product-${idx}`} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        <div className="md:col-span-5 flex items-center space-x-4">
                          <img 
                            src={item.product.images?.[0] || '/api/placeholder/80/80'} 
                            alt={item.product.name} 
                            className="w-16 h-16 object-cover rounded-lg" 
                          />
                          <div className="flex-1">
                            <h3 className="font-semibold">{item.product.name}</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">{item.product.description}</p>
                            {item.product.stock !== undefined && (
                              <p className="text-xs text-gray-500 mt-1">
                                {item.product.stock > 0 ? `${item.product.stock} in stock` : 'Out of stock'}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="md:col-span-2 text-center">
                          <span className="text-dark-yellow font-bold">{item.product.price} Frw</span>
                        </div>
                        
                        <div className="md:col-span-3">
                          <div className="flex items-center justify-center space-x-3">
                            <button 
                              onClick={() => updateQuantity(item.product._id, item.quantity - 1, 'product')} 
                              className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 transition flex items-center justify-center"
                              disabled={item.product.stock === 0}
                            >
                              <FaMinus size={12} />
                            </button>
                            <span className="w-12 text-center font-semibold">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.product._id, item.quantity + 1, 'product')} 
                              className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 transition flex items-center justify-center"
                              disabled={item.product.stock === item.quantity}
                            >
                              <FaPlus size={12} />
                            </button>
                          </div>
                          {item.product.stock === item.quantity && (
                            <p className="text-xs text-red-500 text-center mt-1">Max stock reached</p>
                          )}
                        </div>
                        
                        <div className="md:col-span-2 flex justify-end items-center">
                          <span className="font-bold text-dark-yellow mr-4">{(item.product.price * item.quantity).toFixed(2)} Frw</span>
                          <button onClick={() => removeFromCart(item.product._id, 'product')} 
                                  className="text-red-500 hover:text-red-700 transition p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full">
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            
            <div className="p-4 bg-gray-50 dark:bg-gray-700 flex justify-between items-center flex-wrap gap-2">
              <button onClick={clearCart} className="text-red-500 hover:text-red-700 font-semibold flex items-center space-x-1">
                <FaTrash className="mr-1" /> {text.clearCart}
              </button>
              <div className="flex space-x-2">
                {services.length === 0 && (
                  <Link to="/services">
                    <button className="text-dark-yellow hover:text-yellow-600 font-semibold flex items-center space-x-1">
                      <FaCalendarCheck className="mr-1" /> {text.bookAnotherService}
                    </button>
                  </Link>
                )}
                <Link to="/">
                  <button className="text-dark-yellow hover:text-yellow-600 font-semibold flex items-center space-x-1">
                    <FaArrowLeft className="mr-1" /> {text.continueShopping}
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-24">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            
            {/* Services Summary */}
            {services.length > 0 && (
              <div className="mb-4 pb-3 border-b dark:border-gray-700">
                <p className="text-sm font-semibold mb-2 text-blue-600 dark:text-blue-400 flex items-center">
                  <FaCalendarCheck className="mr-1" /> Services ({services.length})
                </p>
                <div className="space-y-1">
                  {services.map(service => (
                    <div key={service.product._id} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">{service.product.name}</span>
                      <span className="font-medium">{service.product.price} Frw</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Products Summary */}
            {products.length > 0 && (
              <div className="mb-4 pb-3 border-b dark:border-gray-700">
                <p className="text-sm font-semibold mb-2 text-green-600 dark:text-green-400 flex items-center">
                  <FaBox className="mr-1" /> Products ({products.length})
                </p>
                <div className="space-y-1">
                  {products.map(product => (
                    <div key={product.product._id} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">{product.product.name} x {product.quantity}</span>
                      <span className="font-medium">{(product.product.price * product.quantity).toFixed(2)} Frw</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">{text.subtotal}</span>
                <span className="font-semibold">{getCartTotal().toFixed(2)} Frw</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">{text.shipping}</span>
                <span className="font-semibold">{shippingCost === 0 ? text.freeShipping : `${shippingCost.toFixed(2)} Frw`}</span>
              </div>
              
              <div className="border-t pt-3">
                <div className="flex justify-between">
                  <span className="text-lg font-bold">{text.grandTotal}</span>
                  <span className="text-2xl font-bold text-dark-yellow">{grandTotal.toFixed(2)} Frw</span>
                </div>
              </div>
            </div>
            
            <Link to="/checkout">
              <button className="w-full bg-dark-yellow text-black py-3 rounded-full font-semibold hover:bg-yellow-600 transition mb-3 flex items-center justify-center space-x-2">
                <FaCreditCard />
                <span>{text.checkout}</span>
              </button>
            </Link>
            
            <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400 text-center mt-4">
              <div className="flex items-center justify-center space-x-2">
                <FaShieldAlt className="text-green-500" />
                <span>{text.secureCheckout}</span>
              </div>
              <div className="flex items-center justify-center space-x-2">
                <FaTruck className="text-blue-500" />
                <span>{text.guarantee}</span>
              </div>
            </div>

            {/* Info Note */}
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <p className="text-xs text-blue-600 dark:text-blue-400 flex items-start space-x-1">
                <FaInfoCircle className="flex-shrink-0 mt-0.5" />
                <span>{text.note}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;