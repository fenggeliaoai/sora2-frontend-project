'use client';

import React, { useState, useEffect } from 'react';
import { GlowButton } from '../ui/GlowButton';
import { GlassCard } from '../ui/GlassCard';
import { Rocket, Users, HeadphonesIcon, ShieldCheck } from 'lucide-react';

export function CTASection() {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      const element = document.getElementById('about');
      if (element) {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8) {
          setIsVisible(true);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // 这里可以添加表单提交逻辑
    console.log('提交邮箱:', email);
    // 可以添加成功提示
    alert('感谢您的关注！我们会尽快与您联系。');
    setEmail('');
  };

  const benefits = [
    {
      icon: Users,
      title: '专业团队支持',
      description: '资深技术团队全程陪同，确保项目顺利实施'
    },
    {
      icon: HeadphonesIcon,
      title: '7×24小时服务',
      description: '全天候技术支持，随时解决您的疑问'
    },
    {
      icon: ShieldCheck,
      title: '效果保证',
      description: '承诺服务质量，不满意可随时终止合作'
    }
  ];

  return (
    <section id="about" className="py-20 relative">
      {/* 强烈的光线背景 */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl bg-gradient-to-r from-orange-600/20 to-red-600/20 rounded-full blur-3xl" />
        <div className="absolute inset-0 light-bg opacity-30" />
      </div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* 主要CTA区域 */}
          <div className={`text-center mb-16 ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`}>
            <div className="inline-flex items-center space-x-2 bg-orange-500/20 border border-orange-500/30 rounded-full px-4 py-2 mb-6">
              <Rocket className="w-4 h-4 text-orange-400" />
              <span className="text-orange-400 text-sm font-medium">限时优惠</span>
            </div>

            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
              立即开始
              <span className="bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent"> 免费试用</span>
            </h2>

            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              零门槛上手，专业团队全程支持，体验AI自动化营销的强大力量
            </p>

            {/* 表单区域 */}
            <form onSubmit={handleSubmit} className="max-w-md mx-auto mb-8">
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="输入您的邮箱地址"
                  required
                  className="flex-1 px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-orange-500 focus:bg-white/15 transition-all"
                />
                <GlowButton type="submit" size="lg">
                  立即开始
                </GlowButton>
              </div>
            </form>

            <p className="text-sm text-gray-400">
              无需信用卡 • 14天免费试用 • 随时取消
            </p>
          </div>

          {/* 优势展示 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {benefits.map((benefit, index) => (
              <GlassCard
                key={index}
                className={`text-center hover:scale-105 transition-all duration-300 ${
                  isVisible ? 'animate-fadeInUp' : 'opacity-0'
                }`}
                style={{ animationDelay: `${0.3 + index * 0.2}s` }}
              >
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <benefit.icon className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-lg font-semibold text-white mb-2">{benefit.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{benefit.description}</p>
              </GlassCard>
            ))}
          </div>

          {/* 底部联系信息 */}
          <div className={`text-center ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`} style={{ animationDelay: '1s' }}>
            <GlassCard className="bg-white/5 backdrop-blur-xl border-white/10">
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                  </div>
                  <span className="text-gray-300">系统状态：正常运行</span>
                </div>
                
                <div className="hidden sm:block w-px h-6 bg-white/20" />
                
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">服务热线：</span>
                  <span className="text-orange-400 font-medium">400-888-8888</span>
                </div>
                
                <div className="hidden sm:block w-px h-6 bg-white/20" />
                
                <div className="flex items-center space-x-2">
                  <span className="text-gray-400">邮箱：</span>
                  <span className="text-orange-400 font-medium">contact@smartlink.ai</span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </section>
  );
}