'use client';

import React from 'react';

interface ProtectedButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
}

const ProtectedButton: React.FC<ProtectedButtonProps> = ({
  children,
  onClick,
  disabled = false,
  className = '',
  type = 'button',
  loading = false
}) => {
  const handleClick = () => {
    if (!disabled && !loading && onClick) {
      onClick();
    }
  };

  const baseClasses = `
    relative overflow-hidden
    px-6 py-3 rounded-xl
    font-medium text-white
    bg-gradient-to-r from-blue-600 to-purple-600
    hover:from-blue-700 hover:to-purple-700
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
    transform transition-all duration-200
    hover:scale-105 active:scale-95
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    ${className}
  `;

  return (
    <button
      type={type}
      onClick={handleClick}
      disabled={disabled || loading}
      className={baseClasses}
    >
      <div className="flex items-center justify-center">
        {loading && (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
        )}
        {children}
      </div>
    </button>
  );
};

export default ProtectedButton;