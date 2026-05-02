// frontend/src/pages/Contact.jsx
import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { FaPhone, FaEnvelope, FaMapMarker, FaWhatsapp, FaClock } from 'react-icons/fa';
import toast from 'react-hot-toast';

const Contact = () => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Admin WhatsApp number (Carlos Perez)
    const adminPhone = '0791219732';
    
    const whatsappMessage = `*ABSOLUTE COMPUTER - Contact Form Message*%0A%0A
*Name:* ${formData.name}%0A
*Email:* ${formData.email}%0A
*Phone:* ${formData.phone}%0A
*Subject:* ${formData.subject}%0A
*Message:* ${formData.message}%0A%0A
*Sent from:* Absolute Computer Website`;
    
    const whatsappUrl = `https://wa.me/${adminPhone}?text=${whatsappMessage}`;
    window.open(whatsappUrl, '_blank');
    
    toast.success('Message prepared! You will be redirected to WhatsApp to send.');
    
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    setLoading(false);
  };

  const content = {
    en: { title: 'Contact Us', subtitle: 'We\'re here to help!', address: '107, 4781 49th Street Red Deer, AB', phone: '403-306-2405', email: 'info@absolutecomputer.com', hours: 'Mon-Fri: 9AM-6PM', satHours: 'Sat: 10AM-4PM', sunHours: 'Sun: Closed', name: 'Full Name', emailLabel: 'Email Address', phoneLabel: 'Phone Number', subjectLabel: 'Subject', messageLabel: 'Message', sendBtn: 'Send via WhatsApp', sending: 'Preparing...' },
    fr: { title: 'Contactez-nous', subtitle: 'Nous sommes là pour vous aider!', address: '107, 4781 49th Street Red Deer, AB', phone: '403-306-2405', email: 'info@absolutecomputer.com', hours: 'Lun-Ven: 9h-18h', satHours: 'Sam: 10h-16h', sunHours: 'Dim: Fermé', name: 'Nom complet', emailLabel: 'Adresse email', phoneLabel: 'Téléphone', subjectLabel: 'Sujet', messageLabel: 'Message', sendBtn: 'Envoyer via WhatsApp', sending: 'Préparation...' },
    rw: { title: 'Twandikire', subtitle: 'Turi hano kugira ngo tugufashe!', address: '107, 4781 49th Street Red Deer, AB', phone: '403-306-2405', email: 'info@absolutecomputer.com', hours: 'Kuwa mbere-Kuwa gatanu: 9AM-6PM', satHours: 'Kuwa gatandatu: 10AM-4PM', sunHours: 'Kuwa cyumweru: Tugunze', name: 'Izina ryose', emailLabel: 'Imeri', phoneLabel: 'Numero ya terefone', subjectLabel: 'Ikibazo', messageLabel: 'Ubutumwa', sendBtn: 'Kohereza kuri WhatsApp', sending: 'Birategurwa...' }
  };

  const text = content[language] || content.en;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-bold text-dark-green dark:text-white mb-2">{text.title}</h1>
        <p className="text-gray-600 dark:text-gray-300">{text.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Contact Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <input type="text" name="name" required placeholder={text.name} value={formData.name} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-dark-yellow dark:bg-gray-700" />
            <input type="email" name="email" required placeholder={text.emailLabel} value={formData.email} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-dark-yellow dark:bg-gray-700" />
            <input type="tel" name="phone" placeholder={text.phoneLabel} value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-dark-yellow dark:bg-gray-700" />
            <input type="text" name="subject" required placeholder={text.subjectLabel} value={formData.subject} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-dark-yellow dark:bg-gray-700" />
            <textarea name="message" required rows="5" placeholder={text.messageLabel} value={formData.message} onChange={handleChange} className="w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-dark-yellow dark:bg-gray-700"></textarea>
            <button type="submit" disabled={loading} className="w-full bg-dark-green text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition flex items-center justify-center space-x-2">
              <FaWhatsapp className="text-xl" />
              <span>{loading ? text.sending : text.sendBtn}</span>
            </button>
          </form>
        </div>

        {/* Contact Info */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold mb-4 text-dark-green">Contact Information</h2>
            <div className="space-y-4">
              <p className="flex items-center"><FaMapMarker className="text-dark-yellow mr-3" /> {text.address}</p>
              <p className="flex items-center"><FaPhone className="text-dark-yellow mr-3" /> {text.phone}</p>
              <p className="flex items-center"><FaEnvelope className="text-dark-yellow mr-3" /> {text.email}</p>
              <p className="flex items-center"><FaClock className="text-dark-yellow mr-3" /> {text.hours}<br /><span className="ml-8">{text.satHours}<br /><span className="ml-8">{text.sunHours}</span></span></p>
            </div>
          </div>
          
          <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-6 border-2 border-red-200">
            <h3 className="text-xl font-bold mb-2 text-red-600">🚨 Emergency Support?</h3>
            <p className="mb-3">For urgent technical issues, call us directly:</p>
            <a href="tel:0794784541" className="block text-center bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition">Call Now: 0794784541</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;