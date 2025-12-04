'use client';

import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export function GlassCard({ children, className = '', hover = true, glow = true, style, onClick }: GlassCardProps) {
  const baseClasses = 'relative overflow-hidden';
  const cardClasses = 'bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 transition-all duration-300';
  const hoverClasses = hover ? 'hover:bg-white/10 hover:border-white/20 hover:shadow-xl hover:shadow-orange-500/10 hover:-translate-y-1' : '';
  const glowClasses = glow ? 'shadow-lg shadow-orange-500/5' : '';
  
  return (
    <div className={`${baseClasses} ${className}`} style={style} onClick={onClick}>
      {/* 卡片主体 */}
      <div className={`${cardClasses} ${hoverClasses} ${glowClasses}`}>
        {/* 顶部光线装饰 */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500/50 via-orange-500 to-orange-500/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* 内部光晕效果 */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent rounded-2xl" />
        
        {/* 内容 */}
        <div className="relative z-10">
          {children}
        </div>
      </div>

      {/* 悬浮时的额外光效 */}
      {hover && (
        <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-2xl blur-md" />
        </div>
      )}
    </div>
  );
}