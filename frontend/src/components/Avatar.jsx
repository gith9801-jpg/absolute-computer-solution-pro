import React from 'react';
import { FaUser } from 'react-icons/fa';

const Avatar = ({ user, size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-base',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-2xl'
  };
  
  const sizeClass = sizes[size] || sizes.md;
  
  // Get initials from username
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  
  // Generate a consistent color based on user ID or username
  const getColorFromName = (name) => {
    if (!name) return 'from-dark-yellow to-yellow-600';
    const colors = [
      'from-red-500 to-red-600',
      'from-blue-500 to-blue-600',
      'from-green-500 to-green-600',
      'from-purple-500 to-purple-600',
      'from-pink-500 to-pink-600',
      'from-indigo-500 to-indigo-600',
      'from-teal-500 to-teal-600',
      'from-orange-500 to-orange-600',
      'from-cyan-500 to-cyan-600',
      'from-amber-500 to-amber-600'
    ];
    const index = name.length % colors.length;
    return colors[index];
  };
  
  if (user?.profileImage) {
    return (
      <img
        src={user.profileImage}
        alt={user.username}
        className={`${sizeClass} rounded-full object-cover ${className}`}
        onError={(e) => {
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'flex';
        }}
      />
    );
  }
  
  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-r ${getColorFromName(user?.username)} flex items-center justify-center text-white font-bold ${className}`}>
      {user?.username ? getInitials(user.username) : <FaUser />}
    </div>
  );
};

export default Avatar;