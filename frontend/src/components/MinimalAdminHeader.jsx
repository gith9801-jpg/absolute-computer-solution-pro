import React from 'react';
import { FaMoon, FaSun } from 'react-icons/fa';

const MinimalAdminHeader = ({ darkMode, toggleDarkMode }) => {
  return (
    <div className="bg-white dark:bg-gray-800 shadow-md px-6 py-3 flex justify-between items-center">
      <div className="text-lg font-semibold text-dark-yellow">
        Admin Panel
      </div>
      <button
        onClick={toggleDarkMode}
        className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
        aria-label="Toggle dark mode"
      >
        {darkMode ? <FaSun className="text-yellow-500" size={18} /> : <FaMoon className="text-gray-700 dark:text-gray-300" size={18} />}
      </button>
    </div>
  );
};

export default MinimalAdminHeader;