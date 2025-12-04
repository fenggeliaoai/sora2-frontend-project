'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useServiceConfig, useServiceUrl, useConfig } from '../../utils/configContext';
import VideoForm from './components/VideoForm';
import TaskList from './components/TaskList';
import VideoModal from './components/VideoModal';

// 简化的任务接口
interface Task {
  id: string;
  prompt: string;
  prompt_summary?: string;
  status: string;
  progress: number;
  model: string;
  size: string;
  seconds: string;
  video_url?: string;
  error?: string;
  created_at?: number;
  aspectRatio?: string;
}

export default function Sora2Page() {
  const router = useRouter();
  
  // 用户认证状态管理
  const [userInfo, setUserInfo] = useState<any>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // 获取配置上下文，包含loading状态
  const { loading: configLoading } = useConfig();
  
  // 获取AI聚合平台配置
  const aiAggregationConfig = useServiceConfig('ai_aggregation');
  
  // 获取主API地址
  const mainApiUrl = useServiceUrl('main_api');
  const mainApiConfig = useServiceConfig('main_api');
  const aiAggregationUrl = useServiceUrl('ai_aggregation');
  
  // 表单状态
  const [prompt, setPrompt] = useState('');
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [model, setModel] = useState('sora-2');
  const [size, setSize] = useState('720x1280');
  const [seconds, setSeconds] = useState('10');
  const [selectedLanguage, setSelectedLanguage] = useState('zh-CN');
  const [watermark, setWatermark] = useState(false);
  
  // 任务状态
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTaskCount, setActiveTaskCount] = useState(0);
  const MAX_CONCURRENT_TASKS = 5;
  
  // 弹窗状态
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [currentVideoRatio, setCurrentVideoRatio] = useState('16/9');
  const [currentTaskPrompt, setCurrentTaskPrompt] = useState('');
  
  // 任务列表状态
  const [taskList, setTaskList] = useState<Task[]>([]);
  
  // 错误提示状态
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // 图片识别相关状态
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);

  // 获取本地API配置
  const getLocalApiConfig = () => {
    return {
      baseUrl: mainApiUrl || 'http://14.103.170.18:5000',
      timeout: 30000
    };
  };

  // 获取API配置
  const getApiConfig = () => {
    if (!aiAggregationConfig) {
      return {
        baseUrl: 'https://api.openai.com/v1',
        apiKey: ''
      };
    }
    
    let apiKey = '';
    if (aiAggregationConfig.decryptedData?.bearer_token) {
      apiKey = aiAggregationConfig.decryptedData.bearer_token;
    } else if (aiAggregationConfig.configData?.api_key) {
      apiKey = aiAggregationConfig.configData.api_key;
    }
    
    return {
      baseUrl: aiAggregationConfig.baseUrl || 'https://ai.comfly.chat',
      apiKey: apiKey,
      timeout: 30000
    };
  };

  // 获取当前语言
  const getCurrentLanguage = () => {
    return {
      code: selectedLanguage,
      name: selectedLanguage === 'zh-CN' ? '中文' : 'English'
    };
  };

  // 获取视频比例
  const getAspectRatio = (size: string) => {
    switch (size) {
      case '720x1280':
        return '9/16';
      case '1280x720':
        return '16/9';
      case '1024x1024':
        return '1/1';
      case '768x1024':
        return '3/4';
      case '1024x768':
        return '4/3';
      case '1792x1024':
        return '16/9';
      case '1024x1792':
        return '9/16';
      default:
        return '16/9';
    }
  };

  // 显示错误提示
  const showErrorToastMessage = (message: string) => {
    setErrorMessage(message);
    setShowErrorToast(true);
  };

  // 生成视频
  const handleGenerateVideo = async () => {
    if (!prompt.trim()) {
      showErrorToastMessage('请输入视频描述');
      return;
    }

    if (activeTaskCount >= MAX_CONCURRENT_TASKS) {
      showErrorToastMessage(`当前有 ${activeTaskCount} 个任务正在进行，请稍后再提交新任务`);
      return;
    }

    setIsGenerating(true);
    
    try {
      const apiConfig = getApiConfig();
      const formData = new FormData();
      formData.append('model', model);
      formData.append('prompt', prompt);
      formData.append('size', size);
      formData.append('seconds', seconds);
      
      if (referenceImage) {
        formData.append('reference_image', referenceImage);
      }
      
      formData.append('language', getCurrentLanguage().code);
      formData.append('watermark', watermark.toString());
      
      console.log('🎬 开始生成视频...');
      
      const response = await fetch(`${apiConfig.baseUrl}/v1/videos/generations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      
      // 添加新任务到列表
      const newTask: Task = {
        id: result.id,
        prompt: prompt,
        status: result.status || 'pending',
        progress: result.progress || 0,
        model: model,
        size: size,
        seconds: seconds,
        created_at: Date.now(),
        aspectRatio: getAspectRatio(size)
      };

      setTaskList(prev => [newTask, ...prev]);
      
      // 清空表单
      setPrompt('');
      setReferenceImage(null);
      
      console.log('✅ 视频生成任务已提交:', result.id);
      
    } catch (error: any) {
      console.warn('⚠️ 创建视频任务异常，但不影响页面功能:', error);
      const errorMessage = error?.message || '未知错误';
      showErrorToastMessage('视频生成遇到问题，请稍后重试: ' + errorMessage.substring(0, 100));
    } finally {
      setIsGenerating(false);
    }
  };

  // 图片识别生成提示词
  const handleImageToPrompts = async () => {
    if (!referenceImage) {
      showErrorToastMessage('请先上传一张图片');
      return;
    }

    setIsAnalyzingImage(true);
    
    try {
      const apiConfig = getApiConfig();
      
      const formData = new FormData();
      formData.append('file', referenceImage);
      
      const uploadResponse = await fetch(`${apiConfig.baseUrl}/v1/files`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error(`图片上传失败: ${uploadResponse.status}`);
      }

      const uploadResult = await uploadResponse.json();
      const imageUrl = uploadResult.url;
      
      // 分析图片生成提示词
      const analysisResponse = await fetch(`${apiConfig.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiConfig.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4-vision-preview',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: `请根据这张图片，生成3个适合Sora2视频生成的中文提示词。每个提示词应该简洁、具体，能够准确描述图片中的场景和内容。请只返回3个提示词，每行一个。`
                },
                {
                  type: 'image_url',
                  image_url: imageUrl
                }
              ]
            }
          ],
          max_tokens: 500,
        }),
      });

      if (!analysisResponse.ok) {
        throw new Error(`图片分析失败: ${analysisResponse.status}`);
      }

      const analysisResult = await analysisResponse.json();
      const prompts = analysisResult.choices[0].message.content.split('\n').filter((p: string) => p.trim());
      
      if (prompts.length > 0) {
        setPrompt(prompts[0].trim());
      }
      
      console.log('✅ 图片分析完成，生成提示词:', prompts);
      
    } catch (error: any) {
      console.warn('⚠️ 图片分析异常:', error);
      showErrorToastMessage('图片分析失败: ' + error.message);
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  // 检查登录状态
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      setIsLoggedIn(true);
      setUserInfo(JSON.parse(user));
    }
  }, []);

  // 错误提示自动消失
  useEffect(() => {
    if (showErrorToast) {
      const timer = setTimeout(() => {
        setShowErrorToast(false);
        setErrorMessage('');
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [showErrorToast]);

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col">
      {/* 内容层 */}
      <div className="h-full flex flex-col">
        {/* 标题部分 */}
        <div className="sticky top-0 z-50 bg-black mb-8 lg:mb-12 pb-4 relative">
          {/* 左侧跳转按钮组 */}
          <div className="absolute left-4 top-8 flex space-x-3">
            <button
              onClick={() => router.push('/multichat')}
              className="bg-cyan-500/80 backdrop-blur-lg text-white px-4 py-2 rounded-lg hover:bg-cyan-600 transition-all duration-200 flex items-center space-x-2 shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>AI对话</span>
            </button>
          </div>

          {/* 右侧用户信息栏 */}
          <div className="absolute top-0 right-0 z-[60] p-4 lg:p-6">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-3 p-2 lg:p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-cyan-100"
                >
                  {userInfo?.avatar ? (
                    <img 
                      src={userInfo.avatar} 
                      alt="用户头像" 
                      className="w-10 h-10 rounded-full object-cover border-2 border-cyan-200"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          const defaultAvatar = document.createElement('div');
                          defaultAvatar.className = 'w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold';
                          defaultAvatar.textContent = userInfo?.username?.charAt(0).toUpperCase() || 'U';
                          parent.insertBefore(defaultAvatar, target);
                        }
                      }}
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold">
                      {userInfo?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                  )}
                  <div className="hidden sm:block text-left">
                    <div className="text-sm font-semibold text-cyan-800">{userInfo?.username || '用户'}</div>
                    <div className="text-xs text-cyan-600">Sora2页面</div>
                  </div>
                  <i className={`ri-arrow-down-s-line text-cyan-600 text-lg transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`}></i>
                </button>
                
                {/* 下拉菜单 */}
                {showUserMenu && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-cyan-100 overflow-hidden z-50">
                    <div className="p-2">
                      <Link
                        href="/profile"
                        className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-lg transition-all duration-200 group"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <i className="ri-user-line text-gray-500 group-hover:text-cyan-600 text-lg"></i>
                        <span className="font-medium">个人资料</span>
                      </Link>
                      <Link
                        href="/multichat"
                        className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-lg transition-all duration-200 group"
                        onClick={() => setShowUserMenu(false)}
                      >
                        <i className="ri-chat-3-line text-gray-500 group-hover:text-cyan-600 text-lg"></i>
                        <span className="font-medium">AI对话</span>
                      </Link>
                      <div className="border-t border-gray-200 my-2"></div>
                      <button
                        onClick={() => {
                          localStorage.removeItem('token');
                          localStorage.removeItem('user');
                          setIsLoggedIn(false);
                          setUserInfo(null);
                          setShowUserMenu(false);
                          router.push('/login');
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all duration-200 group"
                      >
                        <i className="ri-logout-box-line text-gray-500 group-hover:text-red-600 text-lg"></i>
                        <span className="font-medium">退出登录</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => router.push('/login')}
                className="flex items-center space-x-3 p-2 lg:p-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <i className="ri-user-add-line text-xl"></i>
                <span className="font-medium">登录</span>
              </button>
            )}
          </div>
          
          <div className="flex flex-col items-center justify-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <h1 className="text-4xl lg:text-6xl font-extrabold text-white drop-shadow-2xl">聚梦科技AI</h1>
              <div className="ml-6">
                <div className="bg-cyan-500 text-white text-2xl lg:text-3xl font-bold px-3 py-1.5 rounded-lg shadow-lg">
                  商业版
                </div>
              </div>
            </div>
            <p className="text-4xl lg:text-6xl text-white font-extrabold text-center drop-shadow-2xl">Sora2 AI 视频生成</p>
          </div>
          
          {/* 分隔线 */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-200 to-transparent h-6 lg:h-8 opacity-50 blur-sm"></div>
            <div className="border-b-2 border-gray-300 relative z-10"></div>
          </div>
        </div>
        
        {/* 主要内容部分 */}
        <div className="flex-1 px-2 py-2 overflow-hidden">
          <div className="w-full h-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
              {/* 左侧：表单区域 */}
              <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 h-full flex flex-col overflow-hidden">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex-shrink-0">创建视频任务</h2>
                <div className="flex-1 overflow-y-auto">
                  <VideoForm
                    prompt={prompt}
                    setPrompt={setPrompt}
                    model={model}
                    setModel={setModel}
                    size={size}
                    setSize={setSize}
                    seconds={seconds}
                    setSeconds={setSeconds}
                    selectedLanguage={selectedLanguage}
                    setSelectedLanguage={setSelectedLanguage}
                    watermark={watermark}
                    setWatermark={setWatermark}
                    referenceImage={referenceImage}
                    setReferenceImage={setReferenceImage}
                    isGenerating={isGenerating}
                    onGenerate={handleGenerateVideo}
                    onImageToPrompts={handleImageToPrompts}
                    isAnalyzingImage={isAnalyzingImage}
                  />
                </div>
              </div>

              {/* 右侧：任务列表 */}
              <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 h-full flex flex-col overflow-hidden">
                <TaskList
                  taskList={taskList}
                  showVideoModal={showVideoModal}
                  videoUrl={videoUrl}
                  currentVideoRatio={currentVideoRatio}
                  currentTaskPrompt={currentTaskPrompt}
                  setShowVideoModal={setShowVideoModal}
                  setVideoUrl={setVideoUrl}
                  setCurrentVideoRatio={setCurrentVideoRatio}
                  setCurrentTaskPrompt={setCurrentTaskPrompt}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 错误提示 */}
      {showErrorToast && (
        <div className="fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2">
          <i className="ri-error-warning-line text-xl"></i>
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 视频模态窗口 */}
      <VideoModal
        show={showVideoModal}
        videoUrl={videoUrl}
        prompt={currentTaskPrompt}
        aspectRatio={currentVideoRatio}
        onClose={() => setShowVideoModal(false)}
      />
    </div>
  );
}