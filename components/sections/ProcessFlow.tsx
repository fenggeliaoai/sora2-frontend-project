'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { ArrowRight, CheckCircle, Clock, Zap, Shield, Users, Settings } from 'lucide-react';

export function ProcessFlow() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const element = document.getElementById('workflow');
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

  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setActiveStep((prev) => (prev + 1) % 4);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  const steps = [
    {
      number: '01',
      title: '需求分析',
      description: '深入了解企业业务需求，制定定制化解决方案',
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      duration: '1-2天'
    },
    {
      number: '02',
      title: '系统配置',
      description: '快速部署系统，配置业务流程和AI模型',
      icon: Settings,
      color: 'from-purple-500 to-pink-500',
      duration: '3-5天'
    },
    {
      number: '03',
      title: '团队培训',
      description: '专业团队培训，确保顺利上手使用',
      icon: Zap,
      color: 'from-orange-500 to-red-500',
      duration: '1-2天'
    },
    {
      number: '04',
      title: '正式上线',
      description: '系统正式运行，持续优化和技术支持',
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      duration: '持续进行'
    }
  ];

  const benefits = [
    {
      icon: Clock,
      title: '快速部署',
      description: '7天内完成系统上线'
    },
    {
      icon: Shield,
      title: '数据安全',
      description: '企业级安全防护体系'
    },
    {
      icon: Zap,
      title: '高效运维',
      description: '自动化运维，降低管理成本'
    }
  ];

  return (
    <section id="workflow" className="py-20 relative">
      {/* 背景装饰 */}
      <div className="absolute inset-0 light-bg opacity-15" />
      
      <div className="container mx-auto px-6 relative z-10">
        {/* 标题区域 */}
        <div className="text-center mb-16">
          <h2 className={`text-4xl md:text-5xl font-bold text-white mb-6 ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`}>
            工作流定制
          </h2>
          <p className={`text-xl text-gray-300 max-w-3xl mx-auto ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`} style={{ animationDelay: '0.2s' }}>
            专业的实施团队，标准化的服务流程，确保项目成功落地
          </p>
        </div>

        {/* 流程步骤 */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-16">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`relative ${
                isVisible ? 'animate-fadeInUp' : 'opacity-0'
              }`}
              style={{ animationDelay: `${index * 0.2}s` }}
            >
              {/* 连接线 */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-orange-500/50 to-transparent" />
              )}

              <GlassCard className={`h-full text-center cursor-pointer transition-all duration-300 ${
                activeStep === index ? 'ring-2 ring-orange-500 scale-105' : ''
              }`}
              onClick={() => setActiveStep(index)}
              >
                {/* 步骤编号 */}
                <div className="text-3xl font-bold text-orange-400 mb-4">{step.number}</div>
                
                {/* 图标 */}
                <div className={`w-16 h-16 bg-gradient-to-br ${step.color} rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <step.icon className="w-8 h-8 text-white" />
                </div>

                {/* 内容 */}
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold text-white">{step.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{step.description}</p>
                  <div className="flex items-center justify-center space-x-1 text-orange-400 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{step.duration}</span>
                  </div>
                </div>

                {/* 活跃状态指示器 */}
                {activeStep === index && (
                  <div className="absolute top-2 right-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full animate-pulse" />
                  </div>
                )}
              </GlassCard>
            </div>
          ))}
        </div>

        {/* 核心优势 */}
        <div className="mb-16">
          <h3 className={`text-2xl font-bold text-white text-center mb-8 ${
            isVisible ? 'animate-fadeInUp' : 'opacity-0'
          }`} style={{ animationDelay: '1s' }}>
            核心优势
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <GlassCard
                key={index}
                className={`text-center group hover:scale-105 transition-all duration-300 ${
                  isVisible ? 'animate-fadeInUp' : 'opacity-0'
                }`}
                style={{ animationDelay: `${1.2 + index * 0.2}s` }}
              >
                <div className="w-16 h-16 bg-orange-500/20 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-500/30 transition-colors">
                  <benefit.icon className="w-8 h-8 text-orange-400" />
                </div>
                
                <h4 className="text-lg font-semibold text-white mb-2">{benefit.title}</h4>
                <p className="text-gray-400 text-sm">{benefit.description}</p>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* 技术栈展示 */}
        <div className={`text-center ${
          isVisible ? 'animate-fadeInUp' : 'opacity-0'
        }`} style={{ animationDelay: '2s' }}>
          <GlassCard className="bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-500/30">
            <h3 className="text-xl font-semibold text-white mb-6">技术架构</h3>
            
            <div className="flex flex-wrap justify-center items-center gap-4">
              {[
                'AI大模型', '云计算', '大数据', '微服务架构', 
                '容器化部署', '实时监控', '自动化运维', '安全防护'
              ].map((tech, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-gray-300 text-sm hover:bg-white/20 transition-colors"
                >
                  {tech}
                </span>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}