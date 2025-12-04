
'use client';

import { useState } from 'react';

export default function WorkflowSection() {
  const [activeStep, setActiveStep] = useState(0);
  const [isImageTransitioning, setIsImageTransitioning] = useState(false);

  const steps = [
    {
      icon: 'ri-edit-line',
      title: '智能文案',
      titleEn: 'Smart Copywriting',
      description: '输入创意主题，AI自动生成吸引人的视频脚本',
      descriptionEn: 'Input creative themes, AI generates engaging video scripts',
      image: 'https://readdy.ai/api/search-image?query=Modern%20AI%20copywriting%20interface%20with%20glowing%20text%20editor%20showing%20creative%20video%20script%20generation%2C%20holographic%20text%20floating%20above%20keyboard%2C%20soft%20blue%20purple%20lighting%2C%20clean%20minimal%20design%20with%20depth%20of%20field%20background&width=600&height=400&seq=step1&orientation=landscape'
    },
    {
      icon: 'ri-mic-line', 
      title: '语音克隆',
      titleEn: 'Voice Cloning',
      description: '选择或上传声音样本，生成自然流畅的配音',
      descriptionEn: 'Select or upload voice samples, generate natural fluent voiceovers',
      image: 'https://readdy.ai/api/search-image?query=Futuristic%20voice%20cloning%20studio%20interface%20with%20sound%20waveforms%20floating%20in%203D%20space%2C%20microphone%20with%20holographic%20audio%20visualization%2C%20purple%20blue%20gradient%20ambient%20lighting%2C%20sleek%20modern%20design&width=600&height=400&seq=step2&orientation=landscape'
    },
    {
      icon: 'ri-user-3-line',
      title: '数字人生成',
      titleEn: 'Digital Human',
      description: '选择虚拟主播形象，自动生成专业播报视频',
      descriptionEn: 'Select virtual presenter, automatically generate professional broadcast videos',
      image: 'https://readdy.ai/api/search-image?query=Beautiful%20young%20woman%20with%20natural%20smile%20looking%20back%20over%20shoulder%20on%20sunny%20green%20grass%20lawn%2C%20golden%20sunlight%20casting%20warm%20glow%2C%20cheerful%20happy%20expression%20with%20raised%20hand%20waving%20gesture%2C%20realistic%20portrait%20photography%20with%20natural%20lighting%20and%20vibrant%20colors&width=600&height=400&seq=digitalhuman&orientation=landscape'
    },
    {
      icon: 'ri-scissors-cut-line',
      title: '智能剪辑',
      titleEn: 'Smart Editing', 
      description: '自动添加字幕、转场效果和背景音乐',
      descriptionEn: 'Automatically add subtitles, transitions and background music',
      image: 'https://readdy.ai/api/search-image?query=Professional%20video%20editing%20interface%20with%20floating%20timeline%20elements%2C%20automated%20subtitle%20generation%2C%20transition%20effects%20in%203D%20space%2C%20modern%20dark%20interface%20with%20neon%20purple%20blue%20highlights&width=600&height=400&seq=step4&orientation=landscape'
    },
    {
      icon: 'ri-share-line',
      title: '一键发布',
      titleEn: 'Auto Publishing',
      description: '同时发布到多个社交媒体平台，定时投放',
      descriptionEn: 'Simultaneously publish to multiple social platforms with scheduled posting',
      image: 'https://readdy.ai/api/search-image?query=Chinese%20social%20media%20multi-platform%20publishing%20dashboard%20showing%20Douyin%20TikTok%20WeChat%20Video%20Kuaishou%20Xiaohongshu%20icons%20floating%20around%20central%20video%20preview%2C%20automated%20scheduling%20interface%20with%20Chinese%20platform%20logos%2C%20one-click%20publishing%20automation%20system%20with%20purple%20blue%20gradients&width=600&height=400&seq=publish-china&orientation=landscape'
    }
  ];

  const handleStepClick = (index: number) => {
    if (index !== activeStep) {
      setIsImageTransitioning(true);
      setTimeout(() => {
        setActiveStep(index);
        setTimeout(() => {
          setIsImageTransitioning(false);
        }, 100);
      }, 200);
    }
  };

  return (
    <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            AI 自动化工作流程
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Automated AI Workflow — 五步完成专业视频制作
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div className="space-y-4">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 ${
                  activeStep === index
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-2xl transform scale-[1.02]'
                    : 'bg-white text-gray-900 hover:bg-gray-50 shadow-lg hover:shadow-xl hover:scale-[1.01]'
                }`}
                onClick={() => handleStepClick(index)}
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                    activeStep === index ? 'bg-white/20 scale-110' : 'bg-gradient-to-r from-blue-600 to-purple-600'
                  }`}>
                    <i className={`${step.icon} text-xl ${
                      activeStep === index ? 'text-white' : 'text-white'
                    }`}></i>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`text-sm font-medium px-2 py-1 rounded-full transition-all duration-300 ${
                        activeStep === index ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-600'
                      }`}>
                        Step {index + 1}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold mb-1">{step.title}</h3>
                    <p className={`text-sm font-medium mb-2 ${
                      activeStep === index ? 'text-blue-100' : 'text-purple-600'
                    }`}>
                      {step.titleEn}
                    </p>
                    <p className={`text-sm leading-relaxed mb-1 ${
                      activeStep === index ? 'text-white/90' : 'text-gray-600'
                    }`}>
                      {step.description}
                    </p>
                    <p className={`text-xs leading-relaxed ${
                      activeStep === index ? 'text-white/70' : 'text-gray-500'
                    }`}>
                      {step.descriptionEn}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="relative">
            <div className={`aspect-[3/2] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-blue-900 to-purple-900 transition-all duration-500 ${
              isImageTransitioning ? 'scale-95 opacity-70' : 'scale-100 opacity-100'
            }`}>
              <div className={`w-full h-full transition-all duration-500 ${
                isImageTransitioning ? 'blur-sm scale-110' : 'blur-0 scale-100'
              }`}>
                <img
                  src={steps[activeStep].image}
                  alt={steps[activeStep].title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className={`absolute inset-0 bg-gradient-to-t from-black/20 to-transparent transition-opacity duration-500 ${
                isImageTransitioning ? 'opacity-60' : 'opacity-100'
              }`} />
              
              {/* 切换时的装饰效果 */}
              <div className={`absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 transition-opacity duration-300 ${
                isImageTransitioning ? 'opacity-100' : 'opacity-0'
              }`} />
            </div>
            
            <div className={`absolute -bottom-4 -right-4 bg-white rounded-2xl p-4 shadow-xl transition-all duration-500 ${
              isImageTransitioning ? 'scale-90 opacity-80' : 'scale-100 opacity-100'
            }`}>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 bg-green-500 rounded-full transition-all duration-300 ${
                  isImageTransitioning ? 'animate-bounce' : 'animate-pulse'
                }`}></div>
                <span className="text-sm font-medium text-gray-900">
                  {isImageTransitioning ? '切换中...' : '实时处理中'}
                </span>
              </div>
            </div>

            {/* 添加切换时的光效 */}
            <div className={`absolute inset-0 rounded-2xl transition-all duration-300 ${
              isImageTransitioning 
                ? 'ring-4 ring-purple-400/50 ring-offset-2 ring-offset-white' 
                : 'ring-0'
            }`} />
          </div>
        </div>
      </div>
    </section>
  );
}
