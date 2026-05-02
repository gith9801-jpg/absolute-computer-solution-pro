import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaPhone, FaUser, FaLock, FaArrowRight, FaLaptop, FaShieldAlt, FaHeadset, FaTruck } from 'react-icons/fa';
import { showSuccessAlert, showErrorAlert, showLoadingAlert, showInfoAlert } from '../utils/sweetAlert';

const Login = () => {
  const { login } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Show loading alert
  showLoadingAlert('Logging in...', 'Please wait while we verify your credentials');
    
    const result = await login(formData.identifier, formData.password);
    
    // Close loading alert using Swal directly
    import('sweetalert2').then(Swal => {
      Swal.close();
    });
    
    if (result.success && result.user) {
      if (result.user.role === 'admin') {
        // showSuccessAlert('Welcome Admin!', 'Redirecting to dashboard...', 1500);
        setTimeout(() => {
          navigate('/admin');
        }, 1500);
      } else {
        // showSuccessAlert('Welcome back! Redirecting to home page...', 1500);
        setTimeout(() => {
          navigate('/');
        }, 1500);
      }
    } else {
      // showErrorAlert('Login Failed', 'Invalid username/phone number or password. Please try again.');
    }
    
    setLoading(false);
  };

  // Rest of your component remains the same...
  const content = {
    en: {
      title: 'Welcome Back',
      subtitle: 'Login to your account',
      identifier: 'Phone Number or Username',
      password: 'Password',
      loginBtn: 'Login',
      loggingIn: 'Logging in...',
      noAccount: "Don't have an account?",
      register: 'Register here',
      forgotPassword: 'Forgot password?',
      welcomeTitle: 'Welcome to Absolute Computer',
      welcomeText: 'Your trusted partner for all computer and IT solutions in Red Deer, AB.',
      features: ['Expert Computer Repair', '24/7 Customer Support', 'Free Cleaning Service', 'Fast Turnaround']
    },
    fr: {
      title: 'Bon Retour',
      subtitle: 'Connectez-vous à votre compte',
      identifier: 'Numéro de téléphone ou nom d\'utilisateur',
      password: 'Mot de passe',
      loginBtn: 'Connexion',
      loggingIn: 'Connexion en cours...',
      noAccount: 'Vous n\'avez pas de compte?',
      register: 'Inscrivez-vous ici',
      forgotPassword: 'Mot de passe oublié?',
      welcomeTitle: 'Bienvenue chez Absolute Computer',
      welcomeText: 'Votre partenaire de confiance pour toutes vos solutions informatiques à Red Deer, AB.',
      features: ['Réparation informatique experte', 'Support client 24/7', 'Nettoyage gratuit', 'Livraison rapide']
    },
    rw: {
      title: 'Urazawe',
      subtitle: 'Injira muri konti yawe',
      identifier: 'Numéro ya terefone cyangwa izina',
      password: 'Ijambobanga',
      loginBtn: 'Injira',
      loggingIn: 'Turakwinjiza...',
      noAccount: 'Nta konti ufite?',
      register: 'Iyandikishe hano',
      forgotPassword: 'Wibagiwe ijambobanga?',
      welcomeTitle: 'Murakaza neza kuri Absolute Computer',
      welcomeText: 'Urukingo rwawe rwizewe kubisubizo bya mudasobwa na IT i Red Deer, AB.',
      features: ['Gukosora mudasobwa n\'ubuhanga', 'Ubufasha bw\'abakiriya 24/7', 'Isukura kubuntu', 'Kohereza byihuse']
    }
  };

  const text = content[language] || content.en;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-green to-green-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-2xl overflow-hidden shadow-2xl">
          
          {/* Left Side - Welcome Section */}
          <div className="bg-gradient-to-br from-dark-green to-green-800 p-8 lg:p-12 flex flex-col justify-center text-white">
            <div className="mb-8">
              <div className="w-16 h-16 bg-dark-yellow rounded-2xl flex items-center justify-center mb-6">
                <FaLaptop className="text-3xl text-black" />
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold mb-4">{text.welcomeTitle}</h1>
              <p className="text-gray-200 leading-relaxed">
                {text.welcomeText}
              </p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-dark-yellow rounded-full flex items-center justify-center">
                  <FaShieldAlt className="text-black text-sm" />
                </div>
                <span className="text-gray-200">{text.features[0]}</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-dark-yellow rounded-full flex items-center justify-center">
                  <FaHeadset className="text-black text-sm" />
                </div>
                <span className="text-gray-200">{text.features[1]}</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-dark-yellow rounded-full flex items-center justify-center">
                  <FaLaptop className="text-black text-sm" />
                </div>
                <span className="text-gray-200">{text.features[2]}</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-dark-yellow rounded-full flex items-center justify-center">
                  <FaTruck className="text-black text-sm" />
                </div>
                <span className="text-gray-200">{text.features[3]}</span>
              </div>
            </div>
            
            <div className="border-t border-white/20 pt-6">
              <div className="flex items-center space-x-4">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 bg-gray-400 rounded-full border-2 border-white"></div>
                  <div className="w-8 h-8 bg-gray-500 rounded-full border-2 border-white"></div>
                  <div className="w-8 h-8 bg-gray-600 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <p className="text-sm font-semibold">5000+ Happy Customers</p>
                  <p className="text-xs text-gray-300">Join our growing community</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right Side - Login Form Section */}
          <div className="bg-white dark:bg-gray-800 p-8 lg:p-12">
            <div className="max-w-md mx-auto w-full">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="mx-auto h-16 w-16 bg-dark-yellow rounded-full flex items-center justify-center mb-4">
                  <FaUser className="text-2xl text-black" />
                </div>
                <h2 className="text-3xl font-extrabold text-dark-green dark:text-white">
                  {text.title}
                </h2>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {text.subtitle}
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {text.identifier}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaPhone className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="identifier"
                        required
                        value={formData.identifier}
                        onChange={handleChange}
                        className="appearance-none relative block w-full px-3 py-3 pl-10 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow focus:border-transparent transition"
                        placeholder="Enter phone number or username"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {text.password}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaLock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="password"
                        name="password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        className="appearance-none relative block w-full px-3 py-3 pl-10 border border-gray-300 dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow focus:border-transparent transition"
                        placeholder="Enter your password"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-4 w-4 text-dark-yellow focus:ring-dark-yellow border-gray-300 rounded"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300">
                      Remember me
                    </label>
                  </div>

                  <div className="text-sm">
                    <a 
                      href="#" 
                      onClick={(e) => {
                        e.preventDefault();
                        showInfoAlert('Forgot Password?', 'Please contact support to reset your password.');
                      }}
                      className="font-medium text-dark-yellow hover:text-yellow-600 transition"
                    >
                      {text.forgotPassword}
                    </a>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-black bg-dark-yellow hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-dark-yellow transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {text.loggingIn}
                      </span>
                    ) : (
                      <span className="flex items-center">
                        {text.loginBtn} <FaArrowRight className="ml-2" />
                      </span>
                    )}
                  </button>
                </div>

                <div className="text-center mt-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {text.noAccount}{' '}
                    <Link to="/register" className="font-medium text-dark-yellow hover:text-yellow-600 transition">
                      {text.register}
                    </Link>
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;