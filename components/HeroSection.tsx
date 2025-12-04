
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function HeroSection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const backgroundImages = [
    'https://readdy.ai/api/search-image?query=Professional%20video%20editing%20interface%20with%20floating%20timeline%20elements%2C%20automated%20subtitle%20generation%2C%20transition%20effects%20in%203D%20space%2C%20modern%20dark%20interface%20with%20neon%20purple%20blue%20highlights%2C%20cinematic%20video%20production%20environment&width=1920&height=1080&seq=hero-edit&orientation=landscape',
    'https://readdy.ai/api/search-image?query=Chinese%20social%20media%20multi-platform%20publishing%20dashboard%20showing%20Douyin%20TikTok%20WeChat%20Video%20Kuaishou%20Xiaohongshu%20icons%20floating%20around%20central%20video%20preview%2C%20automated%20scheduling%20interface%20with%20Chinese%20platform%20logos%2C%20one-click%20publishing%20automation%20system%20with%20purple%20blue%20gradients&width=1920&height=1080&seq=hero-publish-china&orientation=landscape',
    'https://readdy.ai/api/search-image?query=futuristic%20content%20creation%20laboratory%20with%20floating%20digital%20elements%2C%20premium%20purple%20blue%20ambient%20lighting%2C%20sleek%20modern%20design%2C%20high-tech%20video%20production%20environment%2C%20AI%20workspace%20atmosphere&width=1920&height=1080&seq=hero3&orientation=landscape'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentImageIndex((prevIndex) => 
          (prevIndex + 1) % backgroundImages.length
        );
        setIsTransitioning(false);
      }, 500);
    }, 5000);

    return () => clearInterval(interval);
  }, [backgroundImages.length]);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* 背景图片容器 - 双层结构实现平滑切换 */}
      <div className="absolute inset-0">
        {backgroundImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentImageIndex ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
              backgroundImage: `url('${image}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          />
        ))}
        
        {/* 渐变过渡遮罩 */}
        <div className={`absolute inset-0 bg-black/20 transition-opacity duration-500 ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`} />
      </div>
      
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/80 via-blue-900/70 to-purple-900/80"></div>
      
      {/* 主要内容 */}
      <div className="relative z-10 container mx-auto px-6 text-center text-white">
        <div className="max-w-4xl mx-auto">
          <h1 className={`text-5xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight tracking-tight transition-all duration-700 ${
            isTransitioning ? 'transform scale-105' : 'transform scale-100'
          }`}>
            <span className="text-white drop-shadow-2xl">
              从文字到成片发布<br />
              <span className="mt-2 block">AI 一键自动化</span>
            </span>
          </h1>
          <p className={`text-xl md:text-2xl mb-8 text-white/90 max-w-3xl mx-auto font-light transition-all duration-700 drop-shadow-lg ${
            isTransitioning ? 'opacity-80' : 'opacity-100'
          }`}>
            Write once, publish everywhere — 自动化生成高质量视频内容
          </p>
          
          {/* CTA 按钮 */}
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 mb-12">
            <Link href="/register" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-10 py-5 rounded-full text-lg font-medium hover:shadow-2xl hover:scale-105 transition-all whitespace-nowrap shadow-xl">
              免费开始创作
            </Link>
            <Link href="/workflow" className="border-2 border-white/30 text-white px-10 py-5 rounded-full text-lg font-medium hover:bg-white/10 transition-all whitespace-nowrap backdrop-blur-sm">
              查看演示
            </Link>
          </div>

          {/* 特色数据 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
            <div className="text-center backdrop-blur-sm bg-white/10 rounded-2xl p-6 border border-white/20">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">10x</div>
              <div className="text-gray-300 font-medium">效率提升</div>
            </div>
            <div className="text-center backdrop-blur-sm bg-white/10 rounded-2xl p-6 border border-white/20">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-4

0 bg-clip-text text-transparent">50+</div>
              <div className="text-gray-300 font-medium">模板样式</div>
            </div>
            <div className="text-center backdrop-blur-sm bg-white/10 rounded-2xl p-6 border border-white/20">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">24/7</div>
              <div className="text-gray-300 font-medium">智能处理</div>
            </div>
          </div>
        </div>
      </div>

      {/* 装饰元素 - 添加动态效果 */}
      <div className={`absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full blur-xl animate-pulse transition-all duration-1000 ${
        isTransitioning ? 'scale-125' : 'scale-100'
      }`}></div>
      <div className={`absolute bottom-20 right-10 w-32 h-32 bg-purple-500/20 rounded-full blur-xl animate-pulse transition-all duration-1000 ${
        isTransitioning ? 'scale-125' : 'scale-100'
      }`}></div>
      <div className={`absolute top-1/2 left-1/4 w-16 h-16 bg-white/10 rounded-full blur-lg animate-bounce transition-all duration-1000 ${
        isTransitioning ? 'scale-110' : 'scale-100'
      }`}></div>
      
      {/* 轮播指示器 */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex space-x-3">
          {backgroundImages.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                if (index !== currentImageIndex) {
                  setIsTransitioning(true);
                  setTimeout(() => {
                    setCurrentImageIndex(index);
                    setIsTransitioning(false);
                  }, 500);
                }
              }}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentImageIndex 
                  ? 'bg-white scale-125' 
                  : 'bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
