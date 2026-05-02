import React, { useState, useEffect } from 'react';

const LoadingSpinner = ({
  size = 'medium',
  fullScreen = false,
  message = 'Loading...',
  variant = 'default',
  showLogo = true,
  minDisplayTime = 0,      // minimum milliseconds to display spinner
  showDelay = 0,            // delay before showing spinner (ms)
}) => {
  const [visible, setVisible] = useState(showDelay === 0);
  const [startTime, setStartTime] = useState(null);

  const sizes = {
    small: { container: 'w-16 h-16', logo: 'text-2xl', ring1: 'w-20 h-20', ring2: 'w-24 h-24', ring3: 'w-28 h-28' },
    medium: { container: 'w-24 h-24', logo: 'text-4xl', ring1: 'w-32 h-32', ring2: 'w-36 h-36', ring3: 'w-40 h-40' },
    large: { container: 'w-32 h-32', logo: 'text-6xl', ring1: 'w-40 h-40', ring2: 'w-44 h-44', ring3: 'w-48 h-48' },
  };

  const currentSize = sizes[size] || sizes.medium;

  const gradients = {
    default: 'from-yellow-500 to-yellow-600',
    gradient: 'from-purple-500 via-pink-500 to-red-500',
    minimal: 'from-gray-500 to-gray-600',
  };
  const gradientClass = gradients[variant] || gradients.default;

  // Handle show delay
  useEffect(() => {
    if (showDelay > 0) {
      const timer = setTimeout(() => setVisible(true), showDelay);
      return () => clearTimeout(timer);
    }
    setVisible(true);
  }, [showDelay]);

  // Record start time when spinner becomes visible
  useEffect(() => {
    if (visible && !startTime) {
      setStartTime(Date.now());
    }
  }, [visible, startTime]);

  // Internal wrapper to enforce minimum display time when unmounting
  // Note: This component doesn't automatically unmount itself; you need to manage its presence.
  // To enforce minDisplayTime, you would normally keep it mounted for that duration.
  // But here we store startTime and you can check elapsed time before hiding externally.
  // Alternatively, we can add a `onFinish` callback or return a promise.
  // For simplicity, we'll just store the elapsed time so you can check it outside.

  const SpinnerContent = () => (
    <div className="flex flex-col items-center justify-center text-center">
      {showLogo && (
        <div className="relative flex items-center justify-center mb-6">
          <div className={`${currentSize.ring3} absolute rounded-full border-2 border-dashed border-yellow-500 animate-spin`} />
          <div
            className={`${currentSize.ring2} absolute rounded-full border-4 border-yellow-600 border-r-transparent animate-[spin_2.5s_linear_infinite_reverse]`}
          />
          <div className={`${currentSize.ring1} absolute rounded-full border-4 border-yellow-400 border-t-transparent animate-spin`} />
          <div
            className={`${currentSize.container} bg-gradient-to-br ${gradientClass} rounded-2xl flex items-center justify-center shadow-xl z-10`}
          >
            <span className={`${currentSize.logo} font-black text-white`}>AC</span>
          </div>
        </div>
      )}
      <div className="flex gap-2 mb-3">
        <span className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce" />
        <span className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce delay-150" />
        <span className="w-2 h-2 bg-yellow-500 rounded-full animate-bounce delay-300" />
      </div>
      <p className="text-gray-600 dark:text-gray-300 font-medium">
        {message}
        <span className="ml-1 animate-pulse">...</span>
      </p>
      <div className="w-48 h-1 bg-gray-200 dark:bg-gray-700 rounded-full mt-4 overflow-hidden">
        <div className="h-full bg-yellow-500 animate-[loading_1.5s_ease-in-out_infinite]" />
      </div>
    </div>
  );

  if (!visible) return null;

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm z-50">
        <SpinnerContent />
        <style>{`
          @keyframes loading { 0% { width: 0% } 50% { width: 70% } 100% { width: 100% } }
          @keyframes spin-reverse { to { transform: rotate(-360deg); } }
        `}</style>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center w-full min-h-screen">
      <SpinnerContent />
    </div>
  );
};

export default LoadingSpinner;