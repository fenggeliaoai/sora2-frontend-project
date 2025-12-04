'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Sora2PromptGuide() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('basics');
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  // 复制到剪贴板
  const copyToClipboard = async (text: string, index: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000); // 2秒后重置状态
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  // 提示词示例数据
  const promptExamples = [
    {
      category: '基础提示词',
      examples: [
        {
          title: '动物场景',
          prompt: '一只柯基犬在樱花树下奔跑，花瓣飘落',
          description: '简洁直接的描述，适合新手'
        },
        {
          title: '人物动作',
          prompt: '一个穿着白色连衣裙的女孩在海边跳舞，夕阳西下，海风吹起长发',
          description: '包含人物、动作和场景'
        },
        {
          title: '自然风光',
          prompt: '雪山之巅，云雾缭绕，日出时分，金色阳光洒满山峰',
          description: '描述自然景观和氛围'
        },
        {
          title: '城市景观',
          prompt: '繁华的城市街道，车水马龙，高楼大厦林立，夜晚灯火通明',
          description: '现代都市的场景描述'
        },
        {
          title: '静物特写',
          prompt: '一杯热咖啡放在木质桌子上，蒸汽袅袅升起，旁边有一本书',
          description: '聚焦于细节的描述'
        }
      ]
    },
    {
      category: '电影质感',
      examples: [
        {
          title: '电影风格',
          prompt: '电影风格，宽屏镜头，一个男人在雨夜的霓虹灯下行走，35mm胶片质感，电影级灯光',
          description: '指定摄影风格和技术参数'
        },
        {
          title: '慢动作',
          prompt: '慢动作拍摄，水滴落在荷叶上，涟漪缓缓扩散，微距镜头，4K画质',
          description: '指定摄影技巧和画质要求'
        },
        {
          title: '航拍镜头',
          prompt: '无人机航拍，从高空俯瞰壮丽的峡谷，镜头缓慢下降，展现峡谷的深度和雄伟',
          description: '包含摄像机运动描述'
        },
        {
          title: '特写镜头',
          prompt: '特写镜头，人物面部表情的变化，眼神特写，情绪丰富的表演',
          description: '聚焦人物表情和情感'
        },
        {
          title: '延时摄影',
          prompt: '延时摄影，云层在天空中快速移动，日出日落的光影变化，城市从白天到夜晚的转变',
          description: '时间压缩的视觉效果'
        }
      ]
    },
    {
      category: '艺术风格',
      examples: [
        {
          title: '水彩画风格',
          prompt: '水彩画风格，色彩柔和，边缘模糊，东方山水画的意境，水墨晕染效果',
          description: '特定的艺术风格描述'
        },
        {
          title: '赛博朋克',
          prompt: '赛博朋克风格，未来城市，霓虹灯闪烁，飞行汽车穿梭，雨中街道反射着彩色光芒',
          description: '特定美学风格的描述'
        },
        {
          title: '梵高风格',
          prompt: '梵高《星空》风格，旋转的笔触，鲜艳的色彩，动态的纹理，表现主义风格',
          description: '模仿著名画家的风格'
        },
        {
          title: '奇幻世界',
          prompt: '魔法森林，发光的蘑菇，漂浮的岛屿，瀑布从天空倾泻而下，魔法光芒闪烁',
          description: '想象力和创意的结合'
        },
        {
          title: '复古胶片',
          prompt: '1980年代复古胶片质感，颗粒感明显，色彩偏暖，老式家庭录像带风格',
          description: '特定年代的视觉风格'
        }
      ]
    },
    {
      category: '动态场景',
      examples: [
        {
          title: '动作场景',
          prompt: '功夫高手在竹林中打斗，竹叶飞舞，动作迅猛，武侠电影风格',
          description: '动态的动作场景'
        },
        {
          title: '自然变化',
          prompt: '花朵从花蕾到绽放的延时摄影，露珠滴落，蝴蝶飞舞，春天的到来',
          description: '自然界的动态变化'
        },
        {
          title: '城市生活',
          prompt: '繁忙的十字路口，行人来来往往，红绿灯变化，城市生活的节奏感',
          description: '城市生活的动态场景'
        },
        {
          title: '天气变化',
          prompt: '从晴天到雷雨的天气变化，乌云聚集，闪电划过，大雨倾盆而下',
          description: '天气现象的动态展示'
        },
        {
          title: '动物行为',
          prompt: '一群鸟儿同时起飞，翅膀扇动，在天空中形成优美的队形，迁徙的壮观景象',
          description: '动物的自然行为'
        }
      ]
    }
  ];

  const tips = [
    {
      icon: '🎯',
      title: '明确主体',
      description: '清晰地描述你想要的主要对象或场景'
    },
    {
      icon: '🎨',
      title: '丰富细节',
      description: '添加颜色、光照、材质等视觉细节'
    },
    {
      icon: '📹',
      title: '运动描述',
      description: '描述物体的运动、镜头移动和动态变化'
    },
    {
      icon: '🎭',
      title: '情感氛围',
      description: '包含情感词汇和氛围描述'
    },
    {
      icon: '🔧',
      title: '技术参数',
      description: '指定摄影风格、镜头类型、画质等'
    },
    {
      icon: '⚡',
      title: '简洁有力',
      description: '避免过于冗长，保持描述的精确性'
    }
  ];

  const bestPractices = [
    {
      title: '结构化提示词',
      content: '主体 + 动作 + 环境 + 情感 + 技术参数',
      example: '一只橘猫在阳光下打滚，花园背景，温馨惬意的氛围，自然光线拍摄',
      fullPrompt: '一只毛茸茸的橘猫在花园的阳光下打滚，周围有鲜花和绿草，温馨惬意的氛围，自然光线拍摄，浅景深效果，4K高清画质'
    },
    {
      title: '渐进式优化',
      content: '从简单到复杂，逐步添加细节',
      example: '简单：一只鸟 → 复杂：一只蓝色的鹦鹉站在树枝上唱歌',
      fullPrompt: '一只色彩鲜艳的蓝色鹦鹉站在茂密的树枝上唱歌，羽毛在阳光下闪闪发光，背景是热带雨林，清新的晨光透过树叶洒下'
    },
    {
      title: '避免常见错误',
      content: '避免过于抽象或矛盾的描述',
      example: '❌ 错误：一个既高兴又悲伤的人 → ✅ 正确：一个表情复杂的年轻人',
      fullPrompt: '一个表情复杂的年轻人坐在窗前，眼神中既有希望又有忧虑，望着窗外的雨景，情绪丰富的面部特写'
    },
    {
      title: '电影级描述',
      content: '使用专业术语和电影语言',
      example: '特写镜头 + 光线效果 + 情感表达',
      fullPrompt: '特写镜头，一位老人布满皱纹的手抚摸着旧照片，温暖的台灯光线，怀旧的氛围，电影级质感，慢动作效果'
    }
  ];

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col">
      {/* 内容层 */}
      <div className="h-full flex flex-col">
        {/* 标题部分 - 与登录页完全一致，但更紧凑 */}
        <div className="text-center pt-8 pb-4 flex-shrink-0">
          <div className="flex flex-col items-center justify-center mb-4">
            <div className="flex items-center justify-center mb-2">
              <h1 className="text-3xl lg:text-4xl font-extrabold text-white drop-shadow-2xl">聚梦科技AI</h1>
              <div className="ml-4">
                <div className="bg-cyan-500 text-white text-lg lg:text-xl font-bold px-2 py-1 rounded-lg shadow-lg">
                  商业版
                </div>
              </div>
            </div>
            <p className="text-3xl lg:text-4xl text-white font-extrabold text-center drop-shadow-2xl">Sora2 提示词指南</p>
          </div>
          
          {/* 返回按钮 */}
          <div className="flex justify-center mb-4">
            <button
              onClick={() => router.back()}
              className="bg-white/20 backdrop-blur-lg text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>返回</span>
            </button>
          </div>
          
          {/* 分隔线 - 与登录页完全一致 */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-200 to-transparent h-6 lg:h-8 opacity-50 blur-sm"></div>
            <div className="border-b-2 border-gray-300 relative z-10"></div>
          </div>
        </div>
        
        {/* 主要内容部分 - 占满剩余空间，减少留白 */}
        <div className="flex-1 px-2 py-2 overflow-hidden">
          <div className="w-full h-full">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-full">
              {/* 左侧导航 */}
              <div className="lg:col-span-1 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-4 h-full overflow-y-auto">
                <h3 className="text-lg font-bold text-gray-900 mb-4">快速导航</h3>
                <nav className="space-y-2">
                  {[
                    { id: 'basics', label: '基础概念', icon: '📚' },
                    { id: 'tips', label: '写作技巧', icon: '💡' },
                    { id: 'examples', label: '提示词示例', icon: '✨' },
                    { id: 'practices', label: '最佳实践', icon: '🎯' },
                    { id: 'troubleshooting', label: '常见问题', icon: '🔧' },
                    { id: 'advanced', label: '高级技巧', icon: '🚀' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
                        activeTab === item.id
                          ? 'bg-cyan-500 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span className="text-lg">{item.icon}</span>
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              {/* 右侧内容区域 */}
              <div className="lg:col-span-3 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 h-full overflow-y-auto">
                
                {/* 基础概念 */}
                {activeTab === 'basics' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">📚 基础概念</h2>
                    
                    <div className="bg-cyan-50 border-l-4 border-cyan-500 p-4 rounded-lg">
                      <h3 className="font-semibold text-gray-900 mb-2">什么是Sora2提示词？</h3>
                      <p className="text-gray-700">
                        Sora2提示词是用自然语言描述你想要生成的视频内容的文本。AI会根据你的描述创建对应的视频场景。
                      </p>
                    </div>

                    {/* 核心理念提示 */}
                    <div className="bg-gradient-to-r from-orange-100 to-red-100 border-2 border-orange-300 rounded-xl p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                        <span className="text-2xl mr-2">🎯</span> 核心理念：像导演一样思考
                      </h3>
                      <p className="text-gray-800 leading-relaxed font-medium text-base">
                        <strong>将提示词撰写比作向一位从未看过分镜脚本的摄影指导进行说明。</strong>若你遗漏细节，模型将随意发挥，结果可能与预期不同。通过明确描述镜头目标，你为模型提供更多控制与一致性。
                      </p>
                      <div className="mt-4 bg-white/80 rounded-lg p-4">
                        <p className="text-gray-800 leading-relaxed font-medium text-base">
                          同时，<strong>留白同样有价值</strong>，给模型更多创造空间可以带来意想不到的惊喜。两者的平衡取决于你的目标。
                        </p>
                      </div>
                      <div className="mt-4 bg-white/80 rounded-lg p-4">
                        <p className="text-gray-800 leading-relaxed font-medium text-base">
                          把提示当作一个<strong>愿望清单而非合同</strong>，多次生成会产生不同结果——这是一种特性。最重要的是做好迭代准备，调整相机、光线或动作的小变化会显著影响结果。
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">提示词的作用</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• 指导AI生成具体场景</li>
                          <li>• 控制视觉风格和氛围</li>
                          <li>• 定义角色和动作</li>
                          <li>• 设置环境背景</li>
                        </ul>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">关键要素</h4>
                        <ul className="text-sm text-gray-600 space-y-1">
                          <li>• 主体对象</li>
                          <li>• 动作描述</li>
                          <li>• 环境背景</li>
                          <li>• 情感氛围</li>
                        </ul>
                      </div>
                    </div>

                    <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>提示：</strong>好的提示词应该是具体、清晰且富有画面感的。避免过于抽象或模糊的描述。
                      </p>
                    </div>
                  </div>
                )}

                {/* 写作技巧 */}
                {activeTab === 'tips' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">💡 写作技巧</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {tips.map((tip, index) => (
                        <div key={index} className="bg-gradient-to-br from-cyan-50 to-blue-50 p-4 rounded-xl border border-cyan-200">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="text-2xl">{tip.icon}</span>
                            <h3 className="font-semibold text-gray-900">{tip.title}</h3>
                          </div>
                          <p className="text-gray-600 text-sm">{tip.description}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                      <h3 className="font-semibold text-gray-900 mb-2">📝 提示词公式</h3>
                      <div className="bg-white p-3 rounded-lg font-mono text-sm">
                        [主体] + [动作] + [环境] + [氛围] + [技术参数]
                      </div>
                    </div>
                  </div>
                )}

                {/* 提示词示例 */}
                {activeTab === 'examples' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">✨ 提示词示例</h2>
                    
                    {promptExamples.map((category, catIndex) => (
                      <div key={catIndex} className="space-y-4">
                        <h3 className="text-xl font-semibold text-gray-800">{category.category}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {category.examples.map((example, expIndex) => {
                            const uniqueIndex = `${category.category}-${expIndex}`;
                            return (
                              <div key={expIndex} className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:border-cyan-300 hover:shadow-lg transition-all duration-200">
                                <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-semibold text-gray-900">{example.title}</h4>
                                  <button
                                    onClick={() => copyToClipboard(example.prompt, uniqueIndex)}
                                    className="p-2 text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-all duration-200"
                                    title="复制提示词"
                                  >
                                    {copiedIndex === uniqueIndex ? (
                                      <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                      </svg>
                                    ) : (
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                      </svg>
                                    )}
                                  </button>
                                </div>
                                <div className="relative bg-gray-100 p-3 rounded-lg mb-2">
                                  <p className="text-sm font-mono text-gray-700 pr-8">{example.prompt}</p>
                                  {copiedIndex === uniqueIndex && (
                                    <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-md">
                                      已复制!
                                    </div>
                                  )}
                                </div>
                                <p className="text-xs text-gray-500">{example.description}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong>💡 建议：</strong>可以复制这些示例到视频生成页面进行测试，然后根据自己的需求进行修改。
                      </p>
                    </div>
                  </div>
                )}

                {/* 最佳实践 */}
                {activeTab === 'practices' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">🎯 最佳实践</h2>
                    
                    {bestPractices.map((practice, index) => {
                      const uniqueIndex = `practice-${index}`;
                      return (
                        <div key={index} className="bg-white border-2 border-gray-200 rounded-xl p-5">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{practice.title}</h3>
                            <button
                              onClick={() => copyToClipboard(practice.fullPrompt, uniqueIndex)}
                              className="p-2 text-gray-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-all duration-200"
                              title="复制完整提示词"
                            >
                              {copiedIndex === uniqueIndex ? (
                                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              )}
                            </button>
                          </div>
                          <p className="text-gray-700 mb-3">{practice.content}</p>
                          <div className="bg-gray-50 p-3 rounded-lg mb-3">
                            <p className="text-sm font-mono text-gray-600">
                              简版：{practice.example}
                            </p>
                          </div>
                          <div className="relative bg-cyan-50 p-3 rounded-lg">
                            <p className="text-sm font-mono text-gray-700 pr-8">
                              完整：{practice.fullPrompt}
                            </p>
                            {copiedIndex === uniqueIndex && (
                              <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-md">
                                已复制!
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    <div className="bg-purple-50 border-l-4 border-purple-500 p-4 rounded-lg">
                      <h3 className="font-semibold text-gray-900 mb-2">🎨 创意建议</h3>
                      <ul className="text-sm text-gray-700 space-y-1">
                        <li>• 尝试不同的艺术风格和时期</li>
                        <li>• 结合不同的元素创造独特场景</li>
                        <li>• 使用情感词汇增强感染力</li>
                        <li>• 参考电影和摄影的构图技巧</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* 常见问题 */}
                {activeTab === 'troubleshooting' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">🔧 常见问题</h2>
                    
                    <div className="space-y-4">
                      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-2">❌ 为什么生成的视频不符合预期？</h3>
                        <ul className="text-sm text-gray-700 space-y-1 ml-4">
                          <li>• 描述可能过于模糊或矛盾</li>
                          <li>• 包含了AI难以理解的概念</li>
                          <li>• 描述过于复杂，建议简化</li>
                        </ul>
                      </div>

                      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-2">⚠️ 如何避免常见错误？</h3>
                        <ul className="text-sm text-gray-700 space-y-1 ml-4">
                          <li>• 避免抽象概念，保持具体描述</li>
                          <li>• 不要包含矛盾的信息</li>
                          <li>• 控制提示词长度在合理范围内</li>
                        </ul>
                      </div>

                      <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                        <h3 className="font-semibold text-gray-900 mb-2">✅ 如何优化提示词？</h3>
                        <ul className="text-sm text-gray-700 space-y-1 ml-4">
                          <li>• 从简单开始，逐步添加细节</li>
                          <li>• 参考成功的示例</li>
                          <li>• 多次尝试，找到最佳描述方式</li>
                        </ul>
                      </div>
                    </div>

                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                      <h3 className="font-semibold text-gray-900 mb-2">💡 进阶技巧</h3>
                      <ul className="text-sm text-gray-700 space-y-1">
                        <li>• 使用摄影术语（如：特写、远景、慢动作）</li>
                        <li>• 指定色彩风格和光照效果</li>
                        <li>• 描述情感和氛围增强感染力</li>
                        <li>• 结合多种艺术风格创造独特效果</li>
                      </ul>
                    </div>
                  </div>
                )}

                {/* 高级技巧 */}
                {activeTab === 'advanced' && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-gray-900">🚀 高级技巧</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
                        <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                          <span className="text-2xl mr-2">🎬</span> 镜头语言
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">使用专业摄影术语描述镜头运动</p>
                        <div className="space-y-1">
                          {['特写镜头', '全景镜头', '航拍视角', '跟踪镜头', '慢镜头', '延时摄影'].map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white/70 p-2 rounded-lg">
                              <span className="text-sm text-gray-700">{item}</span>
                              <button
                                onClick={() => copyToClipboard(`电影级${item}，视角切换流畅，专业摄影技法`, `advanced-lens-${idx}`)}
                                className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded hover:bg-purple-200"
                              >
                                使用
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-200">
                        <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                          <span className="text-2xl mr-2">💡</span> 光线效果
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">描述具体的光照条件和效果</p>
                        <div className="space-y-1">
                          {['黄金时刻', '柔和自然光', '戏剧性侧光', '霓虹灯光', '伦勃朗光', '逆光效果'].map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white/70 p-2 rounded-lg">
                              <span className="text-sm text-gray-700">{item}</span>
                              <button
                                onClick={() => copyToClipboard(`${item}，光影层次丰富，视觉冲击力强`, `advanced-light-${idx}`)}
                                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                              >
                                使用
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                        <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                          <span className="text-2xl mr-2">🎨</span> 色彩风格
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">指定色彩方案和视觉风格</p>
                        <div className="space-y-1">
                          {['暖色调', '冷色调', '高对比度', '复古滤镜', '莫兰迪色系', '赛博朋克霓虹'].map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white/70 p-2 rounded-lg">
                              <span className="text-sm text-gray-700">{item}</span>
                              <button
                                onClick={() => copyToClipboard(`${item}风格，色彩和谐统一，视觉美感强`, `advanced-color-${idx}`)}
                                className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                              >
                                使用
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 p-4 rounded-xl border border-yellow-200">
                        <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                          <span className="text-2xl mr-2">😊</span> 情感表达
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">通过描述传达情感和情绪氛围</p>
                        <div className="space-y-1">
                          {['怀旧氛围', '神秘感', '温馨治愈', '紧张刺激', '宁静祥和', '激情澎湃'].map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between bg-white/70 p-2 rounded-lg">
                              <span className="text-sm text-gray-700">{item}</span>
                              <button
                                onClick={() => copyToClipboard(`${item}，情感丰富，感染力强`, `advanced-emotion-${idx}`)}
                                className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded hover:bg-yellow-200"
                              >
                                使用
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-500 p-6 rounded-xl">
                      <h3 className="font-bold text-gray-900 mb-3 flex items-center">
                        <span className="text-2xl mr-2">🏆</span> 综合应用示例
                      </h3>
                      <div className="space-y-4">
                        <div className="bg-white p-4 rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-800">电影级城市夜景</h4>
                            <button
                              onClick={() => copyToClipboard('电影级夜景航拍，赛博朋克风格城市霓虹灯光，冷色调为主，雨后街道反射彩色光芒，神秘未来感氛围，4K超高清画质，专业电影灯光', 'advanced-example-1')}
                              className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                            >
                              {copiedIndex === 'advanced-example-1' ? (
                                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              )}
                            </button>
                          </div>
                          <p className="text-sm text-gray-600 font-mono">
                            电影级夜景航拍，赛博朋克风格城市霓虹灯光，冷色调为主，雨后街道反射彩色光芒，神秘未来感氛围，4K超高清画质
                          </p>
                        </div>

                        <div className="bg-white p-4 rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-800">自然风光纪录片</h4>
                            <button
                              onClick={() => copyToClipboard('纪录片风格，慢动作拍摄，黄金时刻的自然风光，暖色调，柔和自然光线，宁静祥和的氛围，微距镜头捕捉细节，电影级画质', 'advanced-example-2')}
                              className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                            >
                              {copiedIndex === 'advanced-example-2' ? (
                                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              )}
                            </button>
                          </div>
                          <p className="text-sm text-gray-600 font-mono">
                            纪录片风格，慢动作拍摄，黄金时刻的自然风光，暖色调，柔和自然光线，宁静祥和的氛围，微距镜头捕捉细节
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}