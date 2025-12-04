'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Edit3, Mic, User, Scissors, Share, Workflow, Bot, BarChart, Shield } from 'lucide-react';

export function FeatureCards() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const element = document.getElementById('features');
      if (element) {
        const rect = element.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8) {
          setIsVisible(true);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // 初始检查
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    {
      icon: Edit3,
      title: '智能文案',
      description: 'AI驱动的内容创作，批量生成高质量营销文案，支持多种风格和行业模板',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Mic,
      title: '语音合成',
      description: '自然流畅的AI语音合成，支持多种语言和音色，完美适配各种应用场景',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: User,
      title: '数字人合成',
      description: '超逼真数字人生成技术，支持自定义形象和动作，打造专属品牌代言人',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: Scissors,
      title: '智能剪辑',
      description: '自动化视频剪辑工具，智能识别精彩片段，一键生成专业级视频内容',
      color: 'from-orange-500 to-red-500'
    },
    {
      icon: Share,
      title: '多平台发布',
      description: '一键分发到主流社交平台，智能优化内容格式，最大化传播效果',
      color: 'from-indigo-500 to-purple-500'
    },
    {
      icon: Workflow,
      title: '工作流自动化',
      description: '可视化流程设计，自定义业务逻辑，实现端到端的自动化营销',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: Bot,
      title: 'AI智能员工',
      description: '24/7在线的AI助手，智能回复客户咨询，提升客户服务质量',
      color: 'from-red-500 to-pink-500'
    },
    {
      icon: BarChart,
      title: '数据分析',
      description: '实时数据监控和分析，深度洞察用户行为，优化营销策略',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      icon: Shield,
      title: '私有化部署',
      description: '企业级安全防护，支持私有化部署，确保数据安全和合规性',
      color: 'from-gray-500 to-slate-500'
    }
  ];

  return (
    <section id="features" className="py-20 relative">
      {/* 背景装饰 */}
      <div className="absolute inset-0 light-bg opacity-20" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* 标题区域 */}
        <div className="text-center mb-16">
          <h2 className={`text-4xl md:text-5xl font-bold text-white mb-6 ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`}>
            效果差？AI味重？费用贵？
          </h2>
          <p className={`text-xl text-gray-300 max-w-3xl mx-auto ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`} style={{ animationDelay: '0.2s' }}>
            全球最先进的底层AI框架，实时跟进前沿技术，永久提供升级服务，本地轻量私有服务器，免费算力
          </p>
        </div>

        {/* 功能卡片网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <GlassCard
              key={index}
              className={`group h-full hover:scale-105 transition-all duration-300 ${
                isVisible ? 'animate-fadeInUp' : 'opacity-0'
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* 图标区域 */}
              <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-8 h-8 text-white" />
              </div>

              {/* 内容区域 */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white group-hover:text-orange-400 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>

              {/* 底部装饰线 */}
              <div className={`mt-6 h-1 bg-gradient-to-r ${feature.color} rounded-full transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500`} />
            </GlassCard>
          ))}
        </div>

        {/* 底部提示 */}
        <div className={`text-center mt-12 ${
          isVisible ? 'animate-fadeInUp' : 'opacity-0'
        }`} style={{ animationDelay: '1s' }}>
          <div className="inline-flex items-center space-x-2 bg-orange-500/10 border border-orange-500/30 rounded-full px-6 py-3">
            <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
            <span className="text-orange-400">所有功能均已上线，立即体验</span>
          </div>
        </div>
      </div>
    </section>
  );
}