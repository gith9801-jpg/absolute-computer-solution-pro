import Swal from 'sweetalert2';

// Success alert
export const showSuccessAlert = (title, message, timer = 3000) => {
  return Swal.fire({
    icon: 'success',
    title: title,
    text: message,
    timer: timer,
    showConfirmButton: true,
    confirmButtonColor: '#D4A017',
    confirmButtonText: 'OK',
    background: '#fff',
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'bg-dark-yellow text-black hover:bg-yellow-600 px-6 py-2 rounded-lg'
    }
  });
};

// Error alert
export const showErrorAlert = (title, message) => {
  return Swal.fire({
    icon: 'error',
    title: title,
    text: message,
    confirmButtonColor: '#D4A017',
    confirmButtonText: 'OK',
    background: '#fff',
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'bg-dark-yellow text-black hover:bg-yellow-600 px-6 py-2 rounded-lg'
    }
  });
};

// Warning alert
export const showWarningAlert = (title, message) => {
  return Swal.fire({
    icon: 'warning',
    title: title,
    text: message,
    confirmButtonColor: '#D4A017',
    confirmButtonText: 'OK',
    background: '#fff',
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'bg-dark-yellow text-black hover:bg-yellow-600 px-6 py-2 rounded-lg'
    }
  });
};

// Info alert
export const showInfoAlert = (title, message) => {
  return Swal.fire({
    icon: 'info',
    title: title,
    text: message,
    confirmButtonColor: '#D4A017',
    confirmButtonText: 'OK',
    background: '#fff',
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'bg-dark-yellow text-black hover:bg-yellow-600 px-6 py-2 rounded-lg'
    }
  });
};

// Confirm dialog
export const showConfirmDialog = (title, message, confirmText = 'Yes, delete it!', cancelText = 'Cancel') => {
  return Swal.fire({
    title: title,
    text: message,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#6b7280',
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    background: '#fff',
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'px-6 py-2 rounded-lg font-semibold',
      cancelButton: 'px-6 py-2 rounded-lg font-semibold'
    }
  });
};

// Loading alert
export const showLoadingAlert = (title = 'Loading...', message = 'Please wait') => {
  return Swal.fire({
    title: title,
    text: message,
    allowOutsideClick: false,
    allowEscapeKey: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading();
    },
    customClass: {
      popup: 'rounded-xl'
    }
  });
};

// Close alert
export const closeAlert = () => {
  Swal.close();
};

// Toast notification
export const showToast = (icon, title, position = 'top-end', timer = 3000) => {
  const Toast = Swal.mixin({
    toast: true,
    position: position,
    showConfirmButton: false,
    timer: timer,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    }
  });
  
  Toast.fire({
    icon: icon,
    title: title
  });
};

// Input dialog
export const showInputDialog = (title, inputPlaceholder, inputType = 'text') => {
  return Swal.fire({
    title: title,
    input: inputType,
    inputPlaceholder: inputPlaceholder,
    showCancelButton: true,
    confirmButtonColor: '#D4A017',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Submit',
    cancelButtonText: 'Cancel',
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'bg-dark-yellow text-black hover:bg-yellow-600 px-6 py-2 rounded-lg',
      cancelButton: 'px-6 py-2 rounded-lg'
    }
  });
};

// Custom HTML content
export const showCustomAlert = (title, html, icon = 'info') => {
  return Swal.fire({
    title: title,
    html: html,
    icon: icon,
    confirmButtonColor: '#D4A017',
    confirmButtonText: 'OK',
    customClass: {
      popup: 'rounded-xl',
      confirmButton: 'bg-dark-yellow text-black hover:bg-yellow-600 px-6 py-2 rounded-lg'
    }
  });
};