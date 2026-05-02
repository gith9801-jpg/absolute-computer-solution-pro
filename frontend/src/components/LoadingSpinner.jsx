import React from 'react';

const LoadingSpinner = ({ size = 'medium', color = 'dark-yellow', fullScreen = false }) => {
  const sizes = {
    small: 'w-6 h-6',
    medium: 'w-12 h-12',
    large: 'w-16 h-16'
  };

  const colors = {
    'dark-yellow': 'border-dark-yellow',
    'dark-green': 'border-dark-green',
    'white': 'border-white',
    'black': 'border-black'
  };

  const spinnerSize = sizes[size] || sizes.medium;
  const spinnerColor = colors[color] || colors['dark-yellow'];

  const Spinner = () => (
    <div className="flex flex-col items-center justify-center">
      <div className={`${spinnerSize} border-4 ${spinnerColor} border-t-transparent rounded-full animate-spin`}></div>
      <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 bg-opacity-90 dark:bg-opacity-90 flex items-center justify-center z-50">
        <Spinner />
      </div>
    );
  }

  return <Spinner />;
};

export default LoadingSpinner;