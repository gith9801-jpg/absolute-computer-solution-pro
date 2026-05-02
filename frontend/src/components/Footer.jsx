import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaFacebook, FaTwitter, FaInstagram, FaLinkedin, 
  FaCcVisa, FaCcMastercard, FaCcPaypal, FaCcAmex,
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock
} from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold text-yellow-500 mb-4">ABSOLUTE COMPUTER</h3>
            <p className="text-sm text-gray-400 mb-4">
              Your trusted partner for computer and IT solutions in Red Deer, AB since 2010.
            </p>
            <div className="flex space-x-3">
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-yellow-500 hover:text-black transition">
                <FaFacebook size={14} />
              </a>
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-yellow-500 hover:text-black transition">
                <FaTwitter size={14} />
              </a>
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-yellow-500 hover:text-black transition">
                <FaInstagram size={14} />
              </a>
              <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-yellow-500 hover:text-black transition">
                <FaLinkedin size={14} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="text-gray-400 hover:text-yellow-500 transition">About Us</Link></li>
              <li><Link to="/products" className="text-gray-400 hover:text-yellow-500 transition">Shop</Link></li>
              <li><Link to="/services" className="text-gray-400 hover:text-yellow-500 transition">Services</Link></li>
              <li><Link to="/contact" className="text-gray-400 hover:text-yellow-500 transition">Contact</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/help" className="text-gray-400 hover:text-yellow-500 transition">Help Center</Link></li>
              <li><Link to="/returns" className="text-gray-400 hover:text-yellow-500 transition">Returns Policy</Link></li>
              <li><Link to="/terms" className="text-gray-400 hover:text-yellow-500 transition">Terms & Conditions</Link></li>
              <li><Link to="/privacy" className="text-gray-400 hover:text-yellow-500 transition">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-3">
                <FaMapMarkerAlt className="text-yellow-500 mt-0.5" />
                <span className="text-gray-400">107, 4781 49th Street, Red Deer, AB</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaPhone className="text-yellow-500" />
                <span className="text-gray-400">+1 (403) 123-4567</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaEnvelope className="text-yellow-500" />
                <span className="text-gray-400">info@absolutecomputer.com</span>
              </li>
              <li className="flex items-center space-x-3">
                <FaClock className="text-yellow-500" />
                <span className="text-gray-400">Mon-Fri: 9AM - 6PM</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex space-x-3">
              <FaCcVisa size={32} className="text-gray-500" />
              <FaCcMastercard size={32} className="text-gray-500" />
              <FaCcPaypal size={32} className="text-gray-500" />
              <FaCcAmex size={32} className="text-gray-500" />
            </div>
            <p className="text-sm text-gray-500">
              © 2026 ABSOLUTE COMPUTER. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;