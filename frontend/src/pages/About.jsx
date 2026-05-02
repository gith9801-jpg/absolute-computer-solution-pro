// frontend/src/pages/About.jsx
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { FaUserTie, FaPhone, FaMapMarker, FaEnvelope, FaClock } from 'react-icons/fa';

const About = () => {
  const { language } = useLanguage();

  const content = {
    en: {
      title: 'About Absolute Computer Solution',
      owner: 'Carlos Perez',
      role: 'Owner & Lead Technician',
      phone: '403-306-2405',
      address: '107, 4781 49th Street Red Deer, AB',
      description: 'Founded by Carlos Perez, Absolute Computer Solution has been serving the Red Deer community with exceptional computer and IT services since 2010. With over 15 years of experience in the industry, we pride ourselves on delivering high-quality solutions tailored to each customer\'s unique needs.',
      mission: 'Our mission is to provide reliable, affordable, and professional computer services to both home users and businesses. We believe in transparent pricing, honest advice, and exceptional customer service.',
      vision: 'To be the most trusted computer solution provider in Alberta, known for excellence, integrity, and innovation.'
    },
    fr: {
      title: 'À propos de Absolute Computer Solution',
      owner: 'Carlos Perez',
      role: 'Propriétaire et technicien principal',
      phone: '403-306-2405',
      address: '107, 4781 49th Street Red Deer, AB',
      description: 'Fondée par Carlos Perez, Absolute Computer Solution sert la communauté de Red Deer avec des services informatiques exceptionnels depuis 2010. Avec plus de 15 ans d\'expérience dans l\'industrie, nous sommes fiers de fournir des solutions de haute qualité adaptées aux besoins uniques de chaque client.',
      mission: 'Notre mission est de fournir des services informatiques fiables, abordables et professionnels aux utilisateurs domestiques et aux entreprises. Nous croyons en une tarification transparente, des conseils honnêtes et un service client exceptionnel.',
      vision: 'Être le fournisseur de solutions informatiques le plus fiable en Alberta, reconnu pour l\'excellence, l\'intégrité et l\'innovation.'
    },
    rw: {
      title: 'Ibyerekeye Absolute Computer Solution',
      owner: 'Carlos Perez',
      role: 'Nyiricyubahiro & Umuhanga Mukuru',
      phone: '403-306-2405',
      address: '107, 4781 49th Street Red Deer, AB',
      description: 'Yashinzwe na Carlos Perez, Absolute Computer Solution ikorera mu mujyi wa Red Deer itanga serivisi z\'ikirenga za mudasobwa kuva 2010. Hamwe n\'uburambe bwisaga imyaka 15 mu nganda, twishimiye gutanga ibisubizo by\'ikirenga bihuye n\'ibyo abakenera.',
      mission: 'Intego yacu ni ugutanga serivisi zizewe, zihendutse, kandi z\'ubumenyi kubakoresha murugo n\'ubucuruzi. Twizera ibiciro bihambaye, inama z\'ukuri, na serivisi nziza.',
      vision: 'Kuba intera yizewe mu gutanga ibisubizo bya mudasobwa muri Alberta, izwi mu byiza, unyangamugayo, n\'ubuhanga.'
    }
  };

  const text = content[language] || content.en;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-dark-green to-green-800 rounded-2xl text-white p-8 md:p-12 mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{text.title}</h1>
        <p className="text-lg opacity-90 max-w-3xl">{text.description}</p>
      </div>

      {/* Owner Info Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 md:p-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="bg-dark-yellow rounded-full w-16 h-16 flex items-center justify-center">
              <FaUserTie className="text-2xl text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-dark-green dark:text-white">{text.owner}</h2>
              <p className="text-dark-yellow">{text.role}</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <p className="flex items-center"><FaPhone className="text-dark-yellow mr-3" /> {text.phone}</p>
            <p className="flex items-center"><FaMapMarker className="text-dark-yellow mr-3" /> {text.address}</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-dark-yellow mb-3">Our Mission</h3>
            <p className="text-gray-700 dark:text-gray-300">{text.mission}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-dark-yellow mb-3">Our Vision</h3>
            <p className="text-gray-700 dark:text-gray-300">{text.vision}</p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6 bg-dark-green rounded-2xl text-white">
          <div className="text-3xl font-bold text-dark-yellow mb-2">5000+</div>
          <div>Happy Customers</div>
        </div>
        <div className="text-center p-6 bg-dark-green rounded-2xl text-white">
          <div className="text-3xl font-bold text-dark-yellow mb-2">10000+</div>
          <div>Devices Repaired</div>
        </div>
        <div className="text-center p-6 bg-dark-green rounded-2xl text-white">
          <div className="text-3xl font-bold text-dark-yellow mb-2">15+</div>
          <div>Years Experience</div>
        </div>
      </div>
    </div>
  );
};

export default About;