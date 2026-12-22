import React from 'react';
import nyatiLogo from '../assets/nyati-logo.jpg';

/**
 * Circular Nyati Group brand logo badge.
 */
export default function NyatiLogo({ sizeClass = 'w-10 h-10', className = '' }) {
  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden bg-white border border-stone-200 shadow-xs shrink-0 flex items-center justify-center ${className}`}
    >
      <img
        src={nyatiLogo}
        alt="Nyati Group Logo"
        className="w-full h-full object-cover scale-[1.75]"
      />
    </div>
  );
}
