'use client';

import React, { useState, useEffect, useRef } from 'react';
import { GlowButton } from '../ui/GlowButton';
import { GlassCard } from '../ui/GlassCard';
import { Play, ArrowRight, CheckCircle, Users, TrendingUp, Volume2, VolumeX, Maximize2 } from 'lucide-react';

export function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handlePlayVideo = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleToggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (!isFullscreen) {
        containerRef.current.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  const handleWatchDemo = () => {
    // 点击"观看演示"按钮时自动播放视频
    if (videoRef.current && !isPlaying) {
      videoRef.current.play();
      setIsPlaying(true);
    }
    // 滚动到视频区域
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const features = [
    '全托管服务，零人力成本',
    '私有化部署，数据安全可控',
    'AI驱动，内容生产效率提升10倍',
    '多平台分发，一站式解决方案'
  ];

  const stats = [
    { icon: Users, value: '1000+', label: '企业客户' },
    { icon: TrendingUp, value: '100万+', label: '视频产出' },
    { icon: CheckCircle, value: '99.9%', label: '系统可用性' }
  ];

  return (
    <section className="min-h-screen flex items-center relative overflow-hidden">
      {/* 光线背景装饰 */}
      <div className="absolute inset-0 light-bg opacity-30" />
      
      <div className="container mx-auto px-6 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* 左侧内容 */}
          <div className={`space-y-8 ${isVisible ? 'animate-fadeInUp' : 'opacity-0'}`}>
            {/* 标签 */}
            <div className="inline-flex items-center space-x-2 bg-orange-500/10 border border-orange-500/30 rounded-full px-4 py-2">
              <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
              <span className="text-orange-400 text-sm font-medium">AI驱动的全流程自动化</span>
            </div>

            {/* 主标题 */}
            <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              让企业真正
              <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"> 解放双手</span>
            </h1>

            {/* 副标题 */}
            <p className="text-xl text-gray-300 leading-relaxed max-w-lg">
              AI驱动的全流程自动化营销系统，从素材创作到全平台分发，让内容生产效率提升10倍
            </p>

            {/* 特性列表 */}
            <div className="space-y-3">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-3 text-gray-300">
                  <CheckCircle className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            {/* 按钮组 */}
            <div className="flex flex-col sm:flex-row gap-4">
              <GlowButton 
                size="lg" 
                href="/register"
                className="group"
              >
                立即体验
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </GlowButton>
              
              <GlowButton 
                variant="secondary" 
                size="lg"
                onClick={handleWatchDemo}
              >
                <Play className="mr-2 w-5 h-5" />
                观看演示
              </GlowButton>
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="relative" ref={containerRef}>
            {/* 主视频卡片 */}
            <GlassCard className="group">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-black/50">
                {/* 视频播放器 */}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  src="/hero-video.mp4"
                  muted={isMuted}
                  loop
                  playsInline
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
                
                {/* 视频控制覆盖层 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {/* 播放按钮覆盖层 */}
                  {!isPlaying && (
                    <div 
                      className="absolute inset-0 flex items-center justify-center cursor-pointer"
                      onClick={handlePlayVideo}
                    >
                      <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center backdrop-blur-sm hover:bg-orange-500/30 transition-all duration-300 group-hover:scale-110">
                        <Play className="w-10 h-10 text-orange-400 ml-1" />
                      </div>
                    </div>
                  )}
                  
                  {/* 控制按钮 */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                    {/* 播放/暂停按钮 */}
                    <button
                      onClick={handlePlayVideo}
                      className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                    >
                      {isPlaying ? (
                        <div className="w-4 h-4 bg-white rounded-sm" />
                      ) : (
                        <Play className="w-5 h-5 text-white ml-0.5" />
                      )}
                    </button>
                    
                    <div className="flex items-center space-x-2">
                      {/* 静音按钮 */}
                      <button
                        onClick={handleToggleMute}
                        className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                      >
                        {isMuted ? (
                          <VolumeX className="w-5 h-5 text-white" />
                        ) : (
                          <Volume2 className="w-5 h-5 text-white" />
                        )}
                      </button>
                      
                      {/* 全屏按钮 */}
                      <button
                        onClick={handleFullscreen}
                        className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                      >
                        <Maximize2 className="w-5 h-5 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* 扫描光效 */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-500/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </div>
            </GlassCard>

            {/* 浮动装饰卡片 1 */}
            <div className="absolute -top-8 -left-8 animate-lightFloat">
              <GlassCard className="text-center p-4">
                <div className="text-3xl font-bold text-orange-400">10x</div>
                <div className="text-sm text-gray-400">效率提升</div>
              </GlassCard>
            </div>

            {/* 浮动装饰卡片 2 */}
            <div className="absolute -bottom-8 -right-8 animate-lightFloat" style={{ animationDelay: '2s' }}>
              <GlassCard className="text-center p-4">
                <div className="text-3xl font-bold text-green-400">24/7</div>
                <div className="text-sm text-gray-400">全天候运行</div>
              </GlassCard>
            </div>

            {/* 光线粒子效果 */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl animate-pulse" />
          </div>
        </div>

        {/* 数据展示区域 */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          {stats.map((stat, index) => (
            <div 
              key={index}
              className={`text-center space-y-2 ${isVisible ? 'animate-fadeInUp' : 'opacity-0'}`}
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              <div className="flex items-center justify-center space-x-2">
                <stat.icon className="w-6 h-6 text-orange-500" />
                <span className="text-4xl font-bold text-white">{stat.value}</span>
              </div>
              <p className="text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}