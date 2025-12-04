'use client';

import React from 'react';
import Link from 'next/link';

interface GlowButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
}

export function GlowButton({
  children,
  href,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  target,
  rel,
  type = 'button'
}: GlowButtonProps) {
  const baseClasses = 'relative inline-flex items-center justify-center font-semibold rounded-full transition-all duration-300 overflow-hidden group';
  
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };

  const variantClasses = {
    primary: 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-600/30 hover:shadow-orange-500/50 hover:scale-105',
    secondary: 'border border-orange-500/50 text-white bg-white/5 backdrop-blur-sm hover:bg-orange-500/10 hover:border-orange-500/80'
  };

  const classes = `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`;

  const buttonContent = (
    <>
      {/* 按钮内容 */}
      <span className="relative z-10">{children}</span>
      
      {/* 光线扫过效果 */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
      
      {/* 扫描光效 */}
      <div className="absolute inset-0 rounded-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
      </div>

      {/* 边框光晕 */}
      {variant === 'primary' && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500/20 to-red-500/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      )}
    </>
  );

  if (href) {
    return (
      <Link 
        href={href} 
        className={classes}
        target={target}
        rel={rel}
      >
        {buttonContent}
      </Link>
    );
  }

  return (
    <button 
      onClick={onClick} 
      className={classes}
      type={type}
    >
      {buttonContent}
    </button>
  );
}