import React from 'react';

// A simple hash function to get a consistent color from a list
const getColor = (name) => {
  const colors = [
    'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 
    'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-orange-500'
  ];
  const charCodeSum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[charCodeSum % colors.length];
};

function Avatar({ name }) {
  const firstLetter = name ? name.charAt(0).toUpperCase() : '?';
  const color = getColor(name || '');

  return (
    <div 
      className={`flex items-center justify-center w-10 h-10 rounded-full ${color} text-white font-bold text-lg`}
    >
      {firstLetter}
    </div>
  );
}

export default Avatar;