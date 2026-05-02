import React, { createContext, useState, useContext, useEffect, useTransition } from 'react';
import axios from 'axios';

const LanguageContext = createContext();

// Supported languages
const supportedLanguages = [
  { code: 'en', name: 'English', flag: '🇺🇸', nativeName: 'English' },
  { code: 'fr', name: 'French', flag: '🇫🇷', nativeName: 'Français' },
  { code: 'rw', name: 'Kinyarwanda', flag: '🇷🇼', nativeName: 'Kinyarwanda' }
];

// Default English translations
const defaultTexts = {
  // Navigation
  home: 'Home',
  products: 'Products',
  services: 'Services',
  about: 'About',
  contact: 'Contact',
  cart: 'Cart',
  profile: 'Profile',
  orders: 'My Orders',
  admin: 'Admin Dashboard',
  dashboard: 'Dashboard',
  login: 'Login',
  register: 'Register',
  logout: 'Logout',
  search: 'Search products...',
  language: 'Select Language',
  
  // Common
  loading: 'Loading...',
  save: 'Save',
  cancel: 'Cancel',
  delete: 'Delete',
  edit: 'Edit',
  view: 'View',
  addToCart: 'Add to Cart',
  buyNow: 'Buy Now',
  
  // Footer
  quickLinks: 'Quick Links',
  support: 'Support',
  contactUs: 'Contact Us',
  newsletter: 'Newsletter',
  subscribe: 'Subscribe',
  emailPlaceholder: 'Enter your email address',
  copyright: 'All rights reserved',
  
  // Product
  price: 'Price',
  stock: 'Stock',
  inStock: 'In Stock',
  outOfStock: 'Out of Stock',
  quantity: 'Quantity',
  description: 'Description',
  specifications: 'Specifications',
  reviews: 'Reviews',
  freeShipping: 'Free Shipping',
  securePayment: 'Secure Payment',
  warranty: 'Warranty',
  
  // Messages
  addedToCart: 'added to cart',
  removedFromCart: 'removed from cart',
  loginRequired: 'Please login to continue',
  
  // Hero Section
  heroTitle: 'Premium Computer Products',
  heroSubtitle: 'Discover the best deals on computers, components, and accessories',
  shopNow: 'Shop Now',
  
  // About Page
  aboutUs: 'About Us',
  ourMission: 'Our Mission',
  ourVision: 'Our Vision',
  ourValues: 'Our Values',
  
  // Contact Page
  sendMessage: 'Send Message',
  yourName: 'Your Name',
  yourEmail: 'Your Email',
  yourMessage: 'Your Message',
  
  // FAQ
  faq: 'Frequently Asked Questions',
  helpCenter: 'Help Center'
};

// Preload translations for common languages
const preloadTranslations = {
  fr: {
    home: 'Accueil',
    products: 'Produits',
    services: 'Services',
    about: 'À propos',
    contact: 'Contact',
    cart: 'Panier',
    profile: 'Profil',
    orders: 'Mes commandes',
    admin: 'Tableau de bord administrateur',
    dashboard: 'Tableau de bord',
    login: 'Connexion',
    register: "S'inscrire",
    logout: 'Déconnexion',
    search: 'Rechercher des produits...',
    language: 'Choisir la langue',
    loading: 'Chargement...',
    save: 'Enregistrer',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier',
    view: 'Voir',
    addToCart: 'Ajouter au panier',
    buyNow: 'Acheter maintenant',
    quickLinks: 'Liens rapides',
    support: 'Support',
    contactUs: 'Contactez-nous',
    newsletter: 'Bulletin',
    subscribe: "S'abonner",
    emailPlaceholder: 'Entrez votre adresse e-mail',
    copyright: 'Tous droits réservés',
    price: 'Prix',
    stock: 'Stock',
    inStock: 'En stock',
    outOfStock: 'Rupture de stock',
    quantity: 'Quantité',
    description: 'Description',
    specifications: 'Caractéristiques',
    reviews: 'Avis',
    freeShipping: 'Livraison gratuite',
    securePayment: 'Paiement sécurisé',
    warranty: 'Garantie',
    addedToCart: 'ajouté au panier',
    removedFromCart: 'retiré du panier',
    loginRequired: 'Veuillez vous connecter pour continuer',
    heroTitle: 'Produits informatiques premium',
    heroSubtitle: 'Découvrez les meilleures offres sur les ordinateurs, composants et accessoires',
    shopNow: 'Acheter maintenant',
    aboutUs: 'À propos de nous',
    ourMission: 'Notre mission',
    ourVision: 'Notre vision',
    ourValues: 'Nos valeurs',
    sendMessage: 'Envoyer un message',
    yourName: 'Votre nom',
    yourEmail: 'Votre email',
    yourMessage: 'Votre message',
    faq: 'Questions fréquemment posées',
    helpCenter: "Centre d'aide"
  },
  rw: {
    home: 'Ahabanza',
    products: 'Ibicuruzwa',
    services: 'Serivisi',
    about: 'Ibyacu',
    contact: 'Twandikire',
    cart: 'Igikapu',
    profile: 'Ibyawe',
    orders: 'Amateka yo gutura',
    admin: 'Administrateur',
    dashboard: 'Akarubuga',
    login: 'Injira',
    register: 'Iyandikishe',
    logout: 'Sohora',
    search: 'Shakisha ibicuruzwa...',
    language: 'Hitamo ururimi',
    loading: 'Birimo birahaguruka...',
    save: 'Bika',
    cancel: 'Hagarika',
    delete: 'Siba',
    edit: 'Hindura',
    view: 'Reba',
    addToCart: 'Ongera mu gikapu',
    buyNow: 'Gura ubu',
    quickLinks: 'Amahuza yihuse',
    support: 'Ubufasha',
    contactUs: 'Twandikire',
    newsletter: 'Ibaruwa mpamo',
    subscribe: 'Kwiyandikisha',
    emailPlaceholder: 'Andika imeri yawe',
    copyright: 'Uburenganzira bwose burazwi',
    price: 'Igiciro',
    stock: 'Ibigega',
    inStock: 'Ibigega birahari',
    outOfStock: 'Nta bigega',
    quantity: 'Ingano',
    description: 'Ibisobanuro',
    specifications: 'Ibipimo',
    reviews: 'Ibyakozwe',
    freeShipping: 'Kohereza kubuntu',
    securePayment: 'Kwishyura neza',
    warranty: 'Icyemezo',
    addedToCart: 'yongewe mu gikapu',
    removedFromCart: 'yakuvanywe mu gikapu',
    loginRequired: 'Nyamuneka injira mukonti yawe',
    heroTitle: 'Ibicuruzwa bya mudasobwa byiza',
    heroSubtitle: 'Ibyiza by\'ibicuruzwa kuri mudasobwa, ibice n\'ibikoresho',
    shopNow: 'Gura ubu',
    aboutUs: 'Ibyacu',
    ourMission: 'Intego yacu',
    ourVision: 'Icyerekezo cyacu',
    ourValues: 'Indangagaciro zacu',
    sendMessage: 'Ohereza ubutumwa',
    yourName: 'Izina ryawe',
    yourEmail: 'Imeri yawe',
    yourMessage: 'Ubutumwa bwawe',
    faq: 'Ibibazo bikunze kubazwa',
    helpCenter: 'Ikigo cy\'ubufasha'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved && supportedLanguages.some(l => l.code === saved) ? saved : 'en';
  });
  const [translations, setTranslations] = useState(() => {
    // Try to load from cache first
    const cached = localStorage.getItem(`translations_${language}`);
    if (cached) {
      return JSON.parse(cached);
    }
    // Use preload translations or default
    return preloadTranslations[language] || defaultTexts;
  });
  const [loading, setLoading] = useState(false);
  const [translationProgress, setTranslationProgress] = useState(0);
  const [isPending, startTransition] = useTransition();

  // Load or translate content when language changes
  useEffect(() => {
    loadTranslations();
  }, [language]);

  const loadTranslations = async () => {
    if (language === 'en') {
      setTranslations(defaultTexts);
      return;
    }

    // Check cache first
    const cached = localStorage.getItem(`translations_${language}`);
    if (cached) {
      setTranslations(JSON.parse(cached));
      return;
    }

    // Use preload translations immediately for smooth UI
    if (preloadTranslations[language]) {
      setTranslations(preloadTranslations[language]);
    }
    
    // Then fetch from API in background
    await translateAllTexts();
  };

  const translateAllTexts = async () => {
    setLoading(true);
    setTranslationProgress(0);
    
    const textsToTranslate = Object.values(defaultTexts);
    const textKeys = Object.keys(defaultTexts);
    const translatedTexts = { ...translations };
    
    // Translate in batches
    const batchSize = 10;
    let completed = 0;
    
    for (let i = 0; i < textsToTranslate.length; i += batchSize) {
      const batch = textsToTranslate.slice(i, i + batchSize);
      const batchKeys = textKeys.slice(i, i + batchSize);
      
      try {
        // Use mock translation for demo (replace with actual API)
        const mockTranslations = batch.map((text, idx) => {
          // Simple mock translation for demo
          if (language === 'fr') {
            if (text === 'Home') return 'Accueil';
            if (text === 'Products') return 'Produits';
            if (text === 'Services') return 'Services';
            if (text === 'About') return 'À propos';
            if (text === 'Contact') return 'Contact';
          }
          if (language === 'rw') {
            if (text === 'Home') return 'Ahabanza';
            if (text === 'Products') return 'Ibicuruzwa';
            if (text === 'Services') return 'Serivisi';
            if (text === 'About') return 'Ibyacu';
            if (text === 'Contact') return 'Twandikire';
          }
          return text + (language === 'fr' ? ' (FR)' : ' (RW)');
        });
        
        batchKeys.forEach((key, idx) => {
          translatedTexts[key] = mockTranslations[idx];
        });
        
        completed += batch.length;
        setTranslationProgress(Math.round((completed / textsToTranslate.length) * 100));
        
      } catch (error) {
        console.error('Translation batch error:', error);
      }
      
      // Small delay for smoother UI
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    
    setTranslations(translatedTexts);
    localStorage.setItem(`translations_${language}`, JSON.stringify(translatedTexts));
    setLoading(false);
  };

  const t = (key) => {
    return translations[key] || defaultTexts[key] || key;
  };

  const changeLanguage = async (newLanguage, withTransition = true) => {
    if (!supportedLanguages.some(l => l.code === newLanguage)) return;
    if (newLanguage === language) return;
    
    const updateLanguage = () => {
      setLanguageState(newLanguage);
      localStorage.setItem('language', newLanguage);
      document.documentElement.lang = newLanguage;
      document.documentElement.dir = newLanguage === 'ar' ? 'rtl' : 'ltr';
      
      // Save to backend if user is logged in
      const token = localStorage.getItem('token');
      if (token) {
        axios.post('/api/user/language', { language: newLanguage }, {
          headers: { 'x-auth-token': token }
        }).catch(err => console.error('Error saving language:', err));
      }
    };
    
    if (withTransition) {
      startTransition(updateLanguage);
    } else {
      updateLanguage();
    }
  };

  const detectLanguage = async (text) => {
    try {
      const response = await axios.post('/api/translate/detect', { text });
      return response.data;
    } catch (error) {
      console.error('Language detection error:', error);
      return null;
    }
  };

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage: changeLanguage,
      t,
      loading,
      translationProgress,
      supportedLanguages,
      isPending,
      detectLanguage
    }}>
      {children}
    </LanguageContext.Provider>
  );
};



  export   const saveLanguagePreference = async () => {
  try {
    const token = localStorage.getItem('token');
    if (token) {
      await axios.post('/users/language', { language }, {
        headers: { 'x-auth-token': token }
      });
    }
  } catch (err) {
    // Silently fail - language preference is already saved locally
    console.error('Error saving language preference:', err);
  }
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};