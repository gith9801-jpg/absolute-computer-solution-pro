import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

const Notification = ({ message, type = 'info', duration = 5000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  const types = {
    success: {
      icon: <FaCheckCircle className="text-green-500" />,
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      borderColor: 'border-green-500'
    },
    error: {
      icon: <FaExclamationCircle className="text-red-500" />,
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      borderColor: 'border-red-500'
    },
    info: {
      icon: <FaInfoCircle className="text-blue-500" />,
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      borderColor: 'border-blue-500'
    }
  };

  const currentType = types[type] || types.info;

  return (
    <div className={`fixed bottom-4 right-4 z-50 animate-slide-up`}>
      <div className={`${currentType.bgColor} border-l-4 ${currentType.borderColor} rounded-lg shadow-lg p-4 max-w-md`}>
        <div className="flex items-start">
          <div className="flex-shrink-0 mr-3">
            {currentType.icon}
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-700 dark:text-gray-300">{message}</p>
          </div>
          <button
            onClick={() => {
              setIsVisible(false);
              onClose?.();
            }}
            className="flex-shrink-0 ml-3 text-gray-400 hover:text-gray-600"
          >
            <FaTimes />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Notification;