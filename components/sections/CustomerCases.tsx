'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Building2, TrendingUp, Award, MessageSquare } from 'lucide-react';

export function CustomerCases() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const element = document.getElementById('solutions');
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

  const cases = [
    {
      company: '某知名电商品牌',
      industry: '电子商务',
      logo: '🛒',
      challenge: '内容生产效率低，人力成本高',
      solution: '全流程AI自动化营销系统',
      results: [
        { metric: '内容产量', value: '+500%', icon: TrendingUp },
        { metric: '人力成本', value: '-70%', icon: Building2 },
        { metric: 'ROI提升', value: '+280%', icon: Award }
      ],
      testimonial: '智链的系统彻底改变了我们的营销方式，现在可以用更少的人力创造更大的价值。',
      author: '市场总监',
      avatar: '👩‍💼'
    },
    {
      company: '某教育科技企业',
      industry: '在线教育',
      logo: '📚',
      challenge: '课程内容制作周期长，缺乏个性化',
      solution: 'AI内容生成 + 多平台分发',
      results: [
        { metric: '制作周期', value: '-60%', icon: TrendingUp },
        { metric: '用户满意度', value: '+45%', icon: MessageSquare },
        { metric: '市场份额', value: '+120%', icon: Award }
      ],
      testimonial: '个性化内容生成的能力让我们在竞争激烈的教育市场中脱颖而出。',
      author: '产品负责人',
      avatar: '👨‍💻'
    },
    {
      company: '某本地生活服务平台',
      industry: '生活服务',
      logo: '🏪',
      challenge: '多平台运营复杂，内容质量不稳定',
      solution: '智能剪辑 + 自动化分发',
      results: [
        { metric: '平台覆盖', value: '+300%', icon: Building2 },
        { metric: '内容质量', value: '+85%', icon: Award },
        { metric: '用户增长', value: '+200%', icon: TrendingUp }
      ],
      testimonial: '一套系统解决了我们所有的内容营销需求，效果超出预期。',
      author: '运营总监',
      avatar: '👨‍💼'
    }
  ];

  return (
    <section id="solutions" className="py-20 relative">
      {/* 背景装饰 */}
      <div className="absolute inset-0 light-bg opacity-15" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* 标题区域 */}
        <div className="text-center mb-16">
          <h2 className={`text-4xl md:text-5xl font-bold text-white mb-6 ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`}>
            客户成功案例
          </h2>
          <p className={`text-xl text-gray-300 max-w-3xl mx-auto ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`} style={{ animationDelay: '0.2s' }}>
            真实的企业转型故事，见证AI自动化营销的强大力量
          </p>
        </div>

        {/* 案例卡片 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {cases.map((caseItem, index) => (
            <GlassCard
              key={index}
              className={`group hover:scale-105 transition-all duration-500 ${
                isVisible ? 'animate-fadeInUp' : 'opacity-0'
              }`}
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              {/* 公司信息 */}
              <div className="text-center mb-6">
                <div className="text-4xl mb-3">{caseItem.logo}</div>
                <h3 className="text-xl font-semibold text-white mb-1">{caseItem.company}</h3>
                <span className="inline-block px-3 py-1 bg-orange-500/20 border border-orange-500/30 rounded-full text-orange-400 text-sm">
                  {caseItem.industry}
                </span>
              </div>

              {/* 挑战与解决方案 */}
              <div className="space-y-4 mb-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-1">挑战</h4>
                  <p className="text-gray-300">{caseItem.challenge}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-400 mb-1">解决方案</h4>
                  <p className="text-gray-300">{caseItem.solution}</p>
                </div>
              </div>

              {/* 结果数据 */}
              <div className="space-y-3 mb-6">
                {caseItem.results.map((result, resultIndex) => (
                  <div key={resultIndex} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <result.icon className="w-4 h-4 text-orange-400" />
                      <span className="text-sm text-gray-300">{result.metric}</span>
                    </div>
                    <span className="text-lg font-bold text-green-400">{result.value}</span>
                  </div>
                ))}
              </div>

              {/* 客户评价 */}
              <div className="border-t border-white/10 pt-4">
                <div className="flex items-start space-x-3 mb-3">
                  <div className="text-2xl">{caseItem.avatar}</div>
                  <div className="flex-1">
                    <p className="text-gray-300 text-sm italic mb-2">
                      "{caseItem.testimonial}"
                    </p>
                    <p className="text-orange-400 text-sm font-medium">
                      {caseItem.author}
                    </p>
                  </div>
                </div>
              </div>

              {/* 悬浮效果装饰 */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </GlassCard>
          ))}
        </div>

        {/* 底部统计信息 */}
        <div className={`mt-16 text-center ${
          isVisible ? 'animate-fadeInUp' : 'opacity-0'
        }`} style={{ animationDelay: '1s' }}>
          <div className="inline-flex items-center space-x-8 bg-white/5 backdrop-blur-xl rounded-2xl px-8 py-6 border border-white/10">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-400 mb-1">500+</div>
              <div className="text-sm text-gray-400">服务企业</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400 mb-1">95%</div>
              <div className="text-sm text-gray-400">客户满意度</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400 mb-1">24/7</div>
              <div className="text-sm text-gray-400">技术支持</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}