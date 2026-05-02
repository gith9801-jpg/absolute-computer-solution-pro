import React, { createContext, useContext } from 'react';
import Swal from 'sweetalert2';

const AlertContext = createContext();

export const AlertProvider = ({ children }) => {
  const showAlert = (options) => {
    return Swal.fire({
      confirmButtonColor: '#fbbf24',
      cancelButtonColor: '#6b7280',
      ...options,
      customClass: {
        popup: 'rounded-xl',
        confirmButton: 'bg-yellow-500 text-black hover:bg-yellow-600 px-6 py-2 rounded-lg font-semibold',
        cancelButton: 'px-6 py-2 rounded-lg font-semibold',
        ...options.customClass
      }
    });
  };

  const showSuccess = (title, message) => {
    return showAlert({
      icon: 'success',
      title: title,
      text: message,
      timer: 3000
    });
  };

  const showError = (title, message) => {
    return showAlert({
      icon: 'error',
      title: title,
      text: message
    });
  };

  const showWarning = (title, message) => {
    return showAlert({
      icon: 'warning',
      title: title,
      text: message
    });
  };

  const showInfo = (title, message) => {
    return showAlert({
      icon: 'info',
      title: title,
      text: message
    });
  };

  const showConfirm = (title, message, confirmText = 'Yes, delete it!') => {
    return showAlert({
      title: title,
      text: message,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: confirmText,
      cancelButtonText: 'Cancel'
    });
  };

  const showLoading = (title = 'Loading...') => {
    return showAlert({
      title: title,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  };

  const closeAlert = () => {
    Swal.close();
  };

  return (
    <AlertContext.Provider value={{
      showAlert,
      showSuccess,
      showError,
      showWarning,
      showInfo,
      showConfirm,
      showLoading,
      closeAlert
    }}>
      {children}
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider');
  }
  return context;
};