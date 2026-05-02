import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { FaUser, FaPhone, FaLock, FaCheckCircle, FaLaptop, FaShieldAlt, FaHeadset, FaTruck, FaArrowRight, FaEnvelope } from 'react-icons/fa';
import { showSuccessAlert, showErrorAlert, showLoadingAlert, closeAlert } from '../utils/sweetAlert';

const Register = () => {
  const { register } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (formData.username.length > 20) {
      newErrors.username = 'Username must be less than 20 characters';
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Phone number validation
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Please enter a valid phone number (e.g., +250781234567)';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    } else if (formData.password.length > 50) {
      newErrors.password = 'Password must be less than 50 characters';
    }
    
    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      showErrorAlert('Validation Error', Object.values(newErrors)[0]);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    showLoadingAlert('Creating Account...', 'Please wait while we create your account');
    
    const result = await register({
      username: formData.username,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      password: formData.password
    });
    
    closeAlert();
    
    if (result && result.success) {
      showSuccessAlert('Account Created!', 'Your account has been created successfully. Redirecting to login...', 2000);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else if (result && result.message) {
      showErrorAlert('Registration Failed', result.message);
    } else {
      showErrorAlert('Registration Failed', 'Unable to create account. Please try again.');
    }
    
    setLoading(false);
  };

  const content = {
    en: {
      title: 'Create Account',
      subtitle: 'Join Absolute Computer Solution',
      username: 'Username',
      usernamePlaceholder: 'johndoe123',
      email: 'Email Address',
      emailPlaceholder: 'john@example.com',
      phoneNumber: 'Phone Number',
      phonePlaceholder: '+250781234567',
      password: 'Password',
      passwordPlaceholder: 'Enter your password',
      confirmPassword: 'Confirm Password',
      confirmPlaceholder: 'Confirm your password',
      registerBtn: 'Create Account',
      registering: 'Creating account...',
      haveAccount: 'Already have an account?',
      login: 'Login here',
      benefits: 'Benefits of registering:',
      benefit1: 'Track your orders',
      benefit2: 'Get exclusive offers',
      benefit3: 'Faster checkout process',
      benefit4: 'Chat with support',
      welcomeTitle: 'Join Our Community',
      welcomeText: 'Create an account to enjoy exclusive benefits and the best computer services in Red Deer, AB.',
      features: ['Expert Computer Repair', '24/7 Customer Support', 'Free Cleaning Service', 'Fast Turnaround']
    },
    fr: {
      title: 'Créer un compte',
      subtitle: 'Rejoignez Solution Informatique Absolue',
      username: "Nom d'utilisateur",
      usernamePlaceholder: 'johndoe123',
      email: 'Adresse e-mail',
      emailPlaceholder: 'john@example.com',
      phoneNumber: 'Numéro de téléphone',
      phonePlaceholder: '+250781234567',
      password: 'Mot de passe',
      passwordPlaceholder: 'Entrez votre mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
      confirmPlaceholder: 'Confirmez votre mot de passe',
      registerBtn: 'Créer un compte',
      registering: 'Création du compte...',
      haveAccount: 'Vous avez déjà un compte?',
      login: 'Connectez-vous ici',
      benefits: 'Avantages de l\'inscription:',
      benefit1: 'Suivez vos commandes',
      benefit2: 'Offres exclusives',
      benefit3: 'Paiement plus rapide',
      benefit4: 'Chat avec support',
      welcomeTitle: 'Rejoignez notre communauté',
      welcomeText: 'Créez un compte pour profiter d\'avantages exclusifs et des meilleurs services informatiques à Red Deer, AB.',
      features: ['Réparation informatique experte', 'Support client 24/7', 'Nettoyage gratuit', 'Livraison rapide']
    },
    rw: {
      title: 'Kora Konti',
      subtitle: 'Injira muri Absolute Computer Solution',
      username: 'Izina',
      usernamePlaceholder: 'johndoe123',
      email: 'Aderesi imeri',
      emailPlaceholder: 'john@example.com',
      phoneNumber: 'Numero ya terefone',
      phonePlaceholder: '+250781234567',
      password: 'Ijambobanga',
      passwordPlaceholder: 'Andika ijambobanga',
      confirmPassword: 'Emeza ijambobanga',
      confirmPlaceholder: 'Emeza ijambobanga',
      registerBtn: 'Kora Konti',
      registering: 'Turakora konti...',
      haveAccount: 'Ufite konti?',
      login: 'Injira hano',
      benefits: 'Ibyo unyura mukora konti:',
      benefit1: 'Kurikirana etage zawe',
      benefit2: 'Kubona amakuru yihariye',
      benefit3: 'Kwishyura byihuse',
      benefit4: 'Kubaza ikibazo',
      welcomeTitle: 'Injira muri sosiyete yacu',
      welcomeText: 'Kora konti kugira ngo ubone ibyiza byihariye na serivisi nziza za mudasobwa i Red Deer, AB.',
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
          
          {/* Right Side - Registration Form Section */}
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

              {/* Registration Form */}
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  {/* Username */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {text.username} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaUser className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="username"
                        required
                        value={formData.username}
                        onChange={handleChange}
                        placeholder={text.usernamePlaceholder}
                        className={`appearance-none relative block w-full px-4 py-3 pl-10 border ${errors.username ? 'border-red-500' : 'border-gray-300'} dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow focus:border-transparent transition`}
                      />
                    </div>
                    {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username}</p>}
                    <p className="mt-1 text-xs text-gray-500">Choose a unique username for your account</p>
                  </div>

                  {/* Email Address - NEW FIELD */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {text.email} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaEnvelope className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder={text.emailPlaceholder}
                        className={`appearance-none relative block w-full px-4 py-3 pl-10 border ${errors.email ? 'border-red-500' : 'border-gray-300'} dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow focus:border-transparent transition`}
                      />
                    </div>
                    {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                    <p className="mt-1 text-xs text-gray-500">We'll send order confirmations and updates to this email</p>
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {text.phoneNumber} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaPhone className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="tel"
                        name="phoneNumber"
                        required
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        placeholder={text.phonePlaceholder}
                        className={`appearance-none relative block w-full px-4 py-3 pl-10 border ${errors.phoneNumber ? 'border-red-500' : 'border-gray-300'} dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow focus:border-transparent transition`}
                      />
                    </div>
                    {errors.phoneNumber && <p className="mt-1 text-xs text-red-500">{errors.phoneNumber}</p>}
                    <p className="mt-1 text-xs text-gray-500">Include country code for international numbers</p>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {text.password} *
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
                        placeholder={text.passwordPlaceholder}
                        className={`appearance-none relative block w-full px-4 py-3 pl-10 border ${errors.password ? 'border-red-500' : 'border-gray-300'} dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow focus:border-transparent transition`}
                      />
                    </div>
                    {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
                    <p className="mt-1 text-xs text-gray-500">Password must be at least 6 characters long</p>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      {text.confirmPassword} *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaLock className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="password"
                        name="confirmPassword"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder={text.confirmPlaceholder}
                        className={`appearance-none relative block w-full px-4 py-3 pl-10 border ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'} dark:border-gray-600 placeholder-gray-500 text-gray-900 dark:text-white dark:bg-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-dark-yellow focus:border-transparent transition`}
                      />
                    </div>
                    {errors.confirmPassword && <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>}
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
                        {text.registering}
                      </span>
                    ) : (
                      <span className="flex items-center">
                        {text.registerBtn} <FaArrowRight className="ml-2" />
                      </span>
                    )}
                  </button>
                </div>

                <div className="text-center mt-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {text.haveAccount}{' '}
                    <Link to="/login" className="font-medium text-dark-yellow hover:text-yellow-600 transition">
                      {text.login}
                    </Link>
                  </p>
                </div>
              </form>
              
              {/* Benefits Section */}
              <div className="mt-8 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                <h3 className="font-semibold text-dark-green dark:text-white mb-3 flex items-center">
                  <FaCheckCircle className="mr-2 text-dark-yellow" /> {text.benefits}
                </h3>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-center">
                    <span className="text-dark-yellow mr-2">✓</span> {text.benefit1}
                  </li>
                  <li className="flex items-center">
                    <span className="text-dark-yellow mr-2">✓</span> {text.benefit2}
                  </li>
                  <li className="flex items-center">
                    <span className="text-dark-yellow mr-2">✓</span> {text.benefit3}
                  </li>
                  <li className="flex items-center">
                    <span className="text-dark-yellow mr-2">✓</span> {text.benefit4}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;