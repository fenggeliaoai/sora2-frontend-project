'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useServiceConfig, useServiceUrl, useConfig } from '@/utils/configContext';
import { getEffectiveApiConfigSync } from '@/utils/localConfig';

interface GenerationTask {
  id: string;
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  resultImageUrl?: string;
  uploadedImageUrl?: string;
  model: string;
  aspectRatio: string;
  error?: string;
  createdAt: Date;
}

interface PromptTemplate {
  id: number;
  name: string;
  prompts: string[];
  prompt_count: number;
  imageUrl?: string;
}

export default function Nanobanna2Page() {
  const router = useRouter();
  
  // 用户认证状态管理
  const [userInfo, setUserInfo] = useState<any>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // 获取配置上下文，包含loading状态
  const { loading: configLoading } = useConfig();
  
  // 获取AI聚合平台配置
  const aiAggregationConfig = useServiceConfig('ai_aggregation');
  
  // 获取主API地址
  const mainApiUrl = useServiceUrl('main_api');
  
  // 获取AI聚合平台地址
  const aiAggregationUrl = useServiceUrl('ai_aggregation');

  // API 配置 - 使用动态配置
  const getApiConfig = () => {
    // 如果有配置的服务，使用配置的密钥和地址
    if (aiAggregationConfig && aiAggregationConfig.isActive) {
      let bearerToken = '';
      
      // 尝试从decrypted_data获取，如果没有则从encrypted_data解析
      if (aiAggregationConfig.decryptedData?.bearer_token) {
        bearerToken = aiAggregationConfig.decryptedData.bearer_token;
      } else if (aiAggregationConfig.encrypted_data) {
        try {
          const encryptedData = typeof aiAggregationConfig.encrypted_data === 'string' 
            ? JSON.parse(aiAggregationConfig.encrypted_data) 
            : aiAggregationConfig.encrypted_data;
          bearerToken = encryptedData.bearer_token || '';
        } catch (error) {
          console.error('解析AI聚合平台encrypted_data失败:', error);
        }
      }
      
      // 检查config_data中是否有api_key
      const configApiKey = aiAggregationConfig.configData?.api_key;
      
      const apiKey = bearerToken || configApiKey || '';
            
      if (apiKey) {
        console.log('✅ 使用AI聚合平台配置:', {
          baseUrl: aiAggregationUrl || aiAggregationConfig?.baseUrl || 'https://ai.comfly.chat',
          hasApiKey: !!apiKey
        });
        return {
          baseUrl: aiAggregationUrl || aiAggregationConfig?.baseUrl || 'https://ai.comfly.chat',
          apiKey: apiKey
        };
      } else {
        console.warn('⚠️ AI聚合平台配置存在但未找到API密钥');
      }
    }
    
    // 回退到默认配置
    console.log('⚠️ 使用默认AI聚合平台配置');
    return {
      baseUrl: aiAggregationUrl || 'https://ai.comfly.chat',
      apiKey: ''
    };
  };

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [tasks, setTasks] = useState<GenerationTask[]>([]);
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<string>('1:1');

  // 宽高比选项
  const aspectRatioOptions = [
    { value: '21:9', label: '21:9', description: '超宽屏' },
    { value: '16:9', label: '16:9', description: '宽屏' },
    { value: '4:3', label: '4:3', description: '传统' },
    { value: '3:2', label: '3:2', description: '经典' },
    { value: '1:1', label: '1:1', description: '正方形' },
    { value: '2:3', label: '2:3', description: '竖图' },
    { value: '3:4', label: '3:4', description: '竖屏' },
    { value: '9:16', label: '9:16', description: '手机竖屏' },
    { value: '9:21', label: '9:21', description: '超长竖屏' }
  ];
  const [selectedImageForPreview, setSelectedImageForPreview] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(null);
  const [copySuccessMessage, setCopySuccessMessage] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('nano-banana-2');
  const [promptTemplates, setPromptTemplates] = useState<PromptTemplate[]>([]);

  // 模型选项列表
  const modelOptions = [
    { value: 'nano-banana-2', label: 'nano-banana-2', description: '标准模型' },
    { value: 'nano-banana-2-2k', label: 'nano-banana-2-2k', description: '2K高清模型' },
    { value: 'nano-banana-2-4k', label: 'nano-banana-2-4k', description: '4K超高清模型' },
    { value: 'nano-banana', label: 'nano-banana', description: '增强模型' },
    { value: 'gpt-4o-image', label: 'gpt-4o-image', description: 'GPT-4o图像生成' }
  ];

  
  // 加载提示词模板数据
  useEffect(() => {
    const loadPromptTemplates = async () => {
      try {
        // 加载JSON数据
        const response = await fetch('/prompt_cases_batch_1764764234.json');
        const jsonData = await response.json();
        
        
        console.log('=== 加载的提示词模板数量:', jsonData.length);
        console.log('=== 前5个模板ID:', jsonData.slice(0, 5).map(t => t.id));
        console.log('=== 最后5个模板ID:', jsonData.slice(-5).map(t => t.id));
        
        // 为每个模板匹配本地图片URL
        const templatesWithImages = jsonData.map((template: PromptTemplate) => {
          // 从name字段提取数字ID（例如 "704：超写实风格的女性角色肖像" 提取 "704"）
          const nameMatch = template.name.match(/^(\d+)/);
          const imageId = nameMatch ? nameMatch[1] : template.id.toString();
          // 本地图片路径
          const localImagePath = `/image/${imageId}.jpeg`;
          
          return {
            ...template,
            imageUrl: localImagePath
          };
        });
        
        console.log('=== 处理后的模板数量:', templatesWithImages.length);
        setPromptTemplates(templatesWithImages);
      } catch (error) {
        console.error('加载提示词模板失败:', error);
        // 如果加载失败，使用空数组
        setPromptTemplates([]);
      }
    };
    
    loadPromptTemplates();
  }, []);

  // 检查用户登录状态
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        setUserInfo(JSON.parse(savedUser));
      } catch (error) {
        console.error('解析用户信息失败:', error);
      }
    }
  }, []);

  // 处理图片上传
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        setError('请选择图片文件');
        return;
      }
      
      // 验证文件大小 (10MB)
      if (file.size > 10 * 1024 * 1024) {
        setError('图片大小不能超过10MB');
        return;
      }

      setSelectedImage(file);
      setError('');
      
      // 创建预览
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  
  // 生成图片 - 更新为新API接口
  const generateImage = async () => {
    if (!prompt.trim()) {
      setError('请输入提示词');
      return;
    }

    setIsGenerating(true);
    setError('');
    setSuccessMessage('');

    const newTask: GenerationTask = {
      id: Date.now().toString(),
      prompt: prompt.trim(),
      status: 'processing',
      model: selectedModel,
      aspectRatio: aspectRatio,
      createdAt: new Date()
    };

    setTasks(prev => [newTask, ...prev]);

    try {
      const apiConfig = getApiConfig();
      
      console.log('🎨 开始生成图片，使用API配置:', {
        baseUrl: apiConfig.baseUrl,
        hasApiKey: !!apiConfig.apiKey,
        prompt: prompt.substring(0, 100) + '...',
        model: selectedModel,
        aspectRatio: aspectRatio
      });

      let imageUrl: string | undefined;

      // 如果有参考图片，先上传获取在线链接
      if (selectedImage) {
        console.log('📤 开始上传图片文件...');
        
        const formData = new FormData();
        formData.append('file', selectedImage);
        
        const uploadResponse = await fetch(`${apiConfig.baseUrl}/v1/files`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiConfig.apiKey}`,
          },
          body: formData,
        });

        if (!uploadResponse.ok) {
          const errorText = await uploadResponse.text();
          console.error('❌ 图片上传失败:', {
            status: uploadResponse.status,
            errorText: errorText
          });
          throw new Error(`图片上传失败: ${uploadResponse.status}`);
        }

        const uploadResult = await uploadResponse.json();
        console.log('✅ 图片上传成功:', uploadResult);
        
        imageUrl = uploadResult.url;
      }

      // 准备图片生成请求数据
      const requestData: any = {
        model: selectedModel,
        prompt: prompt.trim(),
        aspect_ratio: aspectRatio
      };

      // 如果有参考图片，添加到请求中
      if (imageUrl) {
        requestData.image = [imageUrl];
        console.log('📎 已添加参考图片URL:', imageUrl);
      }

      console.log('📤 发送图片生成请求:', {
        url: `${apiConfig.baseUrl}/v1/images/generations`,
        hasAuth: !!apiConfig.apiKey,
        hasImage: !!imageUrl,
        promptLength: prompt.length,
        aspectRatio: aspectRatio
      });

      // 发送AI图像生成请求
      const response = await fetch(`${apiConfig.baseUrl}/v1/images/generations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiConfig.apiKey && { 'Authorization': `Bearer ${apiConfig.apiKey}` })
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API请求失败:', {
          status: response.status,
          statusText: response.statusText,
          errorText: errorText
        });
        throw new Error(`生成失败: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ API响应成功:', {
        hasData: !!result.data,
        dataLength: result.data?.length,
        hasUsage: !!result.usage,
        revisedPrompt: result.data?.[0]?.revised_prompt
      });
      
      // 处理响应
      if (result.data && result.data.length > 0) {
        const imageData = result.data[0];
        
        if (imageData.url) {
          // 成功生成图片
          console.log('🔄 更新任务状态为completed:', {
            taskId: newTask.id,
            imageUrl: imageData.url,
            revisedPrompt: imageData.revised_prompt
          });
          
          setTasks(prev => prev.map(task => {
            if (task.id === newTask.id) {
              return {
                ...task,
                status: 'completed',
                resultImageUrl: imageData.url,
                uploadedImageUrl: imageUrl // 保存上传的参考图片URL
              };
            }
            return task;
          }));
          
          setSuccessMessage('图片生成成功！');
          setPrompt('');
          setSelectedImage(null);
          setImagePreview('');
          
          console.log('🎉 图片生成成功:', imageData.url);
        } else {
          throw new Error('响应中未找到图片URL');
        }
      } else {
        throw new Error('响应数据格式错误或为空');
      }
    } catch (error) {
      console.error('❌ 图片生成失败:', error);
      setError(error instanceof Error ? error.message : '生成失败，请重试');
      
      // 更新任务状态为失败
      setTasks(prev => prev.map(task => {
        if (task.id === newTask.id) {
          return {
            ...task,
            status: 'failed',
            error: error instanceof Error ? error.message : '未知错误'
          };
        }
        return task;
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  
  // 复制提示词到剪贴板
  const copyPrompt = async (prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopySuccessMessage('提示词已复制到剪贴板！');
      setTimeout(() => {
        setCopySuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('复制失败:', error);
      setCopySuccessMessage('复制失败，请手动复制');
      setTimeout(() => {
        setCopySuccessMessage('');
      }, 3000);
    }
  };

  // 应用模板
  const applyTemplate = (template: PromptTemplate) => {
    // 打开弹窗而不是直接应用
    setSelectedTemplate(template);
  };

  // 清除消息
  useEffect(() => {
    if (error || successMessage) {
      const timer = setTimeout(() => {
        setError('');
        setSuccessMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, successMessage]);

  // 获取状态图标
  const getStatusIcon = (status: GenerationTask['status']) => {
    switch (status) {
      case 'pending':
        return <div className="w-3 h-3 bg-gray-400 rounded-full animate-pulse"></div>;
      case 'processing':
        return <div className="w-3 h-3 bg-blue-500 rounded-full animate-spin"></div>;
      case 'completed':
        return <div className="w-3 h-3 bg-green-500 rounded-full"></div>;
      case 'failed':
        return <div className="w-3 h-3 bg-red-500 rounded-full"></div>;
    }
  };

  // 获取状态文本
  const getStatusText = (status: GenerationTask['status']) => {
    switch (status) {
      case 'pending':
        return '等待中';
      case 'processing':
        return '生成中';
      case 'completed':
        return '已完成';
      case 'failed':
        return '失败';
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col">
      <div className="h-full flex flex-col">
        {/* 顶部导航区域 - 与sora2页面一致 */}
        <div className="sticky top-0 z-50 bg-black mb-4 lg:mb-6 pb-2 relative">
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
            <button
              onClick={() => router.push('/nanobanna2')}
              className="bg-purple-500/80 backdrop-blur-lg text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-all duration-200 flex items-center space-x-2 shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>AI生图</span>
            </button>
            <button
              onClick={() => router.push('/sora2')}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 flex items-center space-x-2 shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1.586a1 1 0 01.707.293l2.414 2.414a1 1 0 00.707.293H15M3 7l3 3m0 0l3-3m-3 3V4" />
              </svg>
              <span>Sora2视频</span>
            </button>
          </div>
          
          {/* 右侧用户信息栏 */}
          <div className="absolute top-0 right-0 z-[60] p-4 lg:p-6">
            {userInfo ? (
              <div className="relative">
                <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center space-x-3 p-2 lg:p-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    <i className="ri-user-line text-lg"></i>
                  </div>
                  <span className="font-medium hidden lg:block">{userInfo.username || '用户'}</span>
                  <i className="ri-arrow-down-s-line"></i>
                </button>
                
                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
                    <button
                      onClick={() => {
                        router.push('/profile');
                        setIsMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <i className="ri-user-settings-line"></i>
                      <span>个人资料</span>
                    </button>
                    <button
                      onClick={() => {
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        setUserInfo(null);
                        setIsMenuOpen(false);
                        router.push('/login');
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center space-x-2 text-red-600"
                    >
                      <i className="ri-logout-line"></i>
                      <span>退出登录</span>
                    </button>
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
          
          {/* 标题部分 */}
          <div className="flex flex-col items-center justify-center mb-8">
            <p className="text-4xl lg:text-6xl text-white font-extrabold text-center drop-shadow-2xl mt-8">Nanobanna2 图像生成</p>
          </div>
          
          {/* 分隔线 */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-200 to-transparent h-6 lg:h-8 opacity-50 blur-sm"></div>
            <div className="border-b-2 border-gray-300 relative z-10"></div>
          </div>
        </div>

        {/* 主内容区域 - 新布局 */}
        <div className="flex-1 h-[calc(100vh-200px)] px-2 py-2 overflow-hidden">
          <div className="w-full h-full flex space-x-4">
            {/* 左侧：输入区域 - 变窄 */}
            <div className="w-96 flex-shrink-0">
              <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 h-full flex flex-col">
                <h2 className="text-xl font-bold text-gray-900 mb-6">创建图像</h2>
                
                {/* 图片上传 - 紧凑设计 */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">参考图片（可选）</label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      id="nanobanna2-image-upload"
                    />
                    {imagePreview ? (
                      <div className="flex items-center space-x-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                        <img 
                          src={imagePreview} 
                          alt="预览图片" 
                          className="w-16 h-16 object-cover rounded"
                        />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-purple-800">已选择图片</p>
                          <p className="text-xs text-purple-600">点击按钮可重新选择</p>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedImage(null);
                            setImagePreview('');
                          }}
                          className="px-3 py-2 text-red-600 hover:text-red-700 text-sm bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                        >
                          <i className="ri-delete-bin-line mr-1"></i>
                          清除
                        </button>
                      </div>
                    ) : (
                      <label 
                        htmlFor="nanobanna2-image-upload"
                        className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-white hover:bg-gray-50 hover:border-purple-300 transition-all duration-200 group"
                      >
                        <i className="ri-image-line text-gray-400 group-hover:text-purple-500 text-xl mr-3"></i>
                        <span className="text-sm text-gray-600 group-hover:text-purple-600">点击上传图片（可选）</span>
                      </label>
                    )}
                  </div>
                </div>

                {/* 宽高比选择 */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">图片宽高比</label>
                  <div className="grid grid-cols-3 gap-2">
                    {aspectRatioOptions.map((ratio) => (
                      <button
                        key={ratio.value}
                        onClick={() => setAspectRatio(ratio.value)}
                        className={`px-3 py-2 text-sm font-medium rounded-lg border transition-all duration-200 ${
                          aspectRatio === ratio.value
                            ? 'bg-purple-500 text-white border-purple-500'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                        title={ratio.description}
                      >
                        {ratio.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 模型选择 */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">AI模型</label>
                  <div className="space-y-2">
                    {modelOptions.map((model) => (
                      <button
                        key={model.value}
                        onClick={() => setSelectedModel(model.value)}
                        className={`w-full px-3 py-2 text-sm font-medium rounded-lg border transition-all duration-200 text-left ${
                          selectedModel === model.value
                            ? 'bg-blue-500 text-white border-blue-500'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span>{model.label}</span>
                          {selectedModel === model.value && (
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>
                        <div className="text-xs opacity-70">{model.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 提示词输入 - 拉高到按钮上方 */}
                <div className="flex-1 flex flex-col">
                  <label className="block text-sm font-medium text-gray-700 mb-2">图片描述</label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="请描述您想要生成的图片内容..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                    style={{ height: '200px' }}
                    maxLength={1000}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-gray-500">
                      {prompt.length}/1000
                    </span>
                    <button
                      onClick={() => setPrompt('')}
                      className="text-sm text-gray-500 hover:text-gray-700"
                    >
                      清空
                    </button>
                  </div>
                </div>

                {/* 生成按钮 */}
                <button
                  onClick={generateImage}
                  disabled={isGenerating || !prompt.trim()}
                  className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2 mb-4"
                >
                  {isGenerating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>生成中...</span>
                    </>
                  ) : (
                    <>
                      <i className="ri-magic-line"></i>
                      <span>生成图片</span>
                    </>
                  )}
                </button>

                {/* 消息提示 */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                    <div className="flex items-center">
                      <i className="ri-error-warning-line mr-2"></i>
                      {error}
                    </div>
                  </div>
                )}

                {successMessage && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
                    <div className="flex items-center">
                      <i className="ri-check-line mr-2"></i>
                      {successMessage}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 右侧：大区域 - 分为上下两部分 */}
            <div className="flex-1 flex flex-col space-y-4 min-w-0">
              {/* 右上：图片结果展示 - 与提示词模板完全相同的黑色主题 */}
              <div className="flex-0 h-100">
                <div 
                  className="h-full flex flex-col p-6"
                  style={{
                    background: 'radial-gradient(circle at 10% 10%, rgba(56,189,248,0.12), transparent 35%), radial-gradient(circle at 90% 5%, rgba(168,85,247,0.07), transparent 40%)',
                    backgroundColor: '#0b1220'
                  }}
                >
                  <h3 className="text-lg font-bold text-white mb-6">生成结果</h3>
                  
                  {tasks.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-center text-gray-400">
                        <i className="ri-image-line text-6xl mb-4 opacity-60"></i>
                        <p>暂无生成结果</p>
                        <p className="text-sm mt-2">输入描述并点击生成开始</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 overflow-y-auto">
                      {/* 与提示词模板完全相同的网格布局 */}
                      <div 
                        className="grid gap-4"
                        style={{
                          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 280px))'
                        }}
                      >
                        {tasks
                          .filter(task => task.status === 'completed' && task.resultImageUrl)
                          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                          .map((task) => (
                            <article
                              key={task.id}
                              className="prompt-card transition-all duration-200 overflow-hidden flex flex-col group relative"
                              style={{
                                background: 'rgba(17,25,40,0.8)',
                                borderRadius: '18px',
                                border: '1px solid rgba(148,163,184,0.08)',
                                boxShadow: '0 20px 50px rgba(15,23,42,0.4)',
                                backdropFilter: 'blur(10px)',
                                width: '280px'
                              }}
                            >
                              {/* 生成结果图片 - 点击预览 */}
                              <div 
                                onClick={() => setSelectedImageForPreview(task.resultImageUrl!)}
                                className="cursor-pointer"
                              >
                                <img 
                                  src={task.resultImageUrl!} 
                                  alt="生成结果"
                                  className="w-full aspect-[4/3] object-cover transition-opacity"
                                />
                              </div>
                              
                              <div className="p-4 flex flex-col gap-3">
                                <h4 
                                  className="m-0 text-sm font-medium leading-relaxed"
                                  style={{
                                    letterSpacing: '0.01em',
                                    color: '#f8fafc'
                                  }}
                                >
                                {task.prompt.length > 10 ? task.prompt.substring(0, 10) + '...' : task.prompt}
                                </h4>
                                
                                <div className="flex flex-wrap gap-1">
                                  <span 
                                    className="text-xs px-2 py-1 rounded-full"
                                    style={{
                                      background: 'rgba(56,189,248,0.12)',
                                      color: '#bae6fd'
                                    }}
                                  >
                                    {task.uploadedImageUrl ? '参考生成' : '文本生成'}
                                  </span>
                                  <span 
                                    className="text-xs px-2 py-1 rounded-full"
                                    style={{
                                      background: 'rgba(56,189,248,0.12)',
                                      color: '#bae6fd'
                                    }}
                                  >
                                    {task.aspectRatio}
                                  </span>
                                </div>
                                
                                <div 
                                  className="text-xs flex justify-between items-center"
                                  style={{
                                    color: '#94a3b8'
                                  }}
                                >
                                  <span>{new Date(task.createdAt).toLocaleTimeString()}</span>
                                  <span style={{ color: 'rgba(148,163,184,0.4)' }}>•</span>
                                  <span>{task.model}</span>
                                </div>
                              </div>

                              {/* 下载按钮 - 右下角 */}
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation(); // 阻止事件冒泡到父级
                                  
                                  const buttonElement = e.currentTarget;
                                  const originalContent = buttonElement.innerHTML;
                                  
                                  try {
                                    // 显示下载中状态
                                    buttonElement.innerHTML = `
                                      <svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v16l16-8L4 4z"/>
                                      </svg>
                                    `;
                                    
                                    // 获取图片数据
                                    const response = await fetch(task.resultImageUrl!);
                                    const blob = await response.blob();
                                    const url = URL.createObjectURL(blob);
                                    
                                    // 创建下载链接
                                    const link = document.createElement('a');
                                    link.href = url;
                                    link.download = `nanobanna2-${task.id}.png`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                    URL.revokeObjectURL(url);
                                  } catch (error) {
                                    console.error('下载失败:', error);
                                    alert('下载失败，请重试');
                                  } finally {
                                    // 安全地恢复按钮图标
                                    if (buttonElement && buttonElement.innerHTML.includes('animate-spin')) {
                                      buttonElement.innerHTML = originalContent;
                                    }
                                  }
                                }}
                                className="absolute bottom-4 right-4 w-10 h-10 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center text-white transition-all duration-200 shadow-lg hover:shadow-xl opacity-0 group-hover:opacity-100 z-10"
                                title="下载图片"
                              >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l4 4m0 0l-4 4m4-4v10a2 2 0 002-2h4a2 2 0 002 2v10M8 12a2 2 0 100-4 2 2 0 000 4z" />
                                </svg>
                              </button>
                              
                              {/* Hover效果 - 与提示词模板相同 */}
                              <style jsx>{`
                                .prompt-card:hover {
                                  transform: translateY(-6px);
                                  border-color: rgba(56,189,248,0.4);
                                }
                              `}</style>
                            </article>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 右下：提示词模板 - 参考设计的黑色主题卡片展示 */}
              <div className="flex-1 min-h-0">
                <div 
                  className="h-full flex flex-col p-6 rounded-2xl shadow-2xl border border-gray-700/20"
                  style={{
                    background: 'radial-gradient(circle at 10% 10%, rgba(56,189,248,0.12), transparent 35%), radial-gradient(circle at 90% 5%, rgba(168,85,247,0.07), transparent 40%)',
                    backgroundColor: '#0b1220'
                  }}
                >
                  <h3 className="text-lg font-bold text-white mb-6">提示词模板</h3>

                  {/* 模板网格 - 参考设计的卡片布局 */}
                  <div className="flex-1 overflow-y-auto">
                    <div 
                      className="grid gap-6"
                      style={{
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))'
                      }}
                    >
                      {promptTemplates.map(template => (
                        <article
                          key={template.id}
                          onClick={() => applyTemplate(template)}
                          className="prompt-card cursor-pointer transition-all duration-200 overflow-hidden flex flex-col group"
                          style={{
                            background: 'rgba(17,25,40,0.8)',
                            borderRadius: '18px',
                            border: '1px solid rgba(148,163,184,0.08)',
                            boxShadow: '0 20px 50px rgba(15,23,42,0.4)',
                            backdropFilter: 'blur(10px)'
                          }}
                        >
                          {/* 真实案例图片 */}
                          {template.imageUrl ? (
                            <img 
                              src={template.imageUrl} 
                              alt={template.name}
                              className="w-full aspect-[4/3] object-cover"
                              onError={(e) => {
                                // 图片加载失败时显示占位符
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent) {
                                  const placeholder = document.createElement('div');
                                  placeholder.className = 'w-full aspect-[4/3] flex items-center justify-center text-6xl transition-opacity';
                                  placeholder.style.background = 'rgba(148,163,184,0.08)';
                                  placeholder.textContent = '🎨';
                                  parent.insertBefore(placeholder, target);
                                }
                              }}
                            />
                          ) : (
                            <div 
                              className="w-full aspect-[4/3] flex items-center justify-center text-6xl transition-opacity"
                              style={{
                                background: 'rgba(148,163,184,0.08)'
                              }}
                            >
                              🎨
                            </div>
                          )}
                          
                          <div className="p-4 flex flex-col gap-3">
                            <h4 
                              className="m-0 text-sm font-medium leading-relaxed"
                              style={{
                                letterSpacing: '0.01em',
                                color: '#f8fafc'
                              }}
                            >
                              {template.name}
                            </h4>
                            
                            <div 
                              className="text-xs flex justify-between items-center"
                              style={{
                                color: '#94a3b8'
                              }}
                            >
                              <span>{template.prompt_count} 个提示词</span>
                              <span style={{ color: 'rgba(148,163,184,0.4)' }}>•</span>
                              <span>点击应用</span>
                            </div>
                          </div>
                          
                          {/* Hover效果 */}
                          <style jsx>{`
                            .prompt-card:hover {
                              transform: translateY(-6px);
                              border-color: rgba(56,189,248,0.4);
                            }
                          `}</style>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 图片预览弹窗 */}
      {selectedImageForPreview && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 cursor-pointer"
          onClick={() => setSelectedImageForPreview(null)}
        >
          <div className="relative max-w-[90vw] max-h-[90vh]">
            <img 
              src={selectedImageForPreview} 
              alt="预览图片" 
              className="max-w-full max-h-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setSelectedImageForPreview(null)}
              className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white transition-all duration-200"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>
        </div>
      )}

      {/* 模板详情弹窗 */}
      {selectedTemplate && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 cursor-pointer"
          onClick={() => setSelectedTemplate(null)}
        >
          <div 
            className="relative max-w-[70vw] max-h-[85vh] w-full max-w-6xl bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 友好的提示消息 */}
            {copySuccessMessage && (
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[60]">
                <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2 animate-pulse">
                  <i className="ri-check-line"></i>
                  <span>{copySuccessMessage}</span>
                </div>
              </div>
            )}

            {/* 弹窗头部 */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white">{selectedTemplate.name}</h3>
              <button
                onClick={() => setSelectedTemplate(null)}
                className="p-2 bg-red-500 hover:bg-red-600 rounded-lg text-white transition-colors"
                title="关闭弹窗" value="关闭弹窗"
              >
                <i className="ri-close-line text-xl"></i>关闭
              </button>
            </div>

            {/* 弹窗内容 - 左右布局 */}
            <div className="flex flex-col lg:flex-row h-[calc(90vh-120px)]">
              {/* 左侧：提示词列表 */}
              <div className="w-full lg:w-3/8 p-6 overflow-y-auto border-r border-gray-700">
                <h4 className="text-lg font-semibold text-white mb-4">提示词列表</h4>
                <div className="space-y-4">
                  {selectedTemplate.prompts.map((prompt, index) => (
                    <div key={index} className="bg-gray-800 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">提示词 {index + 1}</span>
                        <button
                          onClick={() => copyPrompt(prompt)}
                          className="px-3 py-1 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors flex items-center space-x-1"
                        >
                          <i className="ri-file-copy-line"></i>
                          <span>一键复制</span>
                        </button>
                      </div>
                      <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">
                        {prompt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 右侧：图片展示 */}
              <div className="w-full lg:w-5/8 p-4 bg-gray-800 flex items-center justify-center">
                {selectedTemplate.imageUrl ? (
                  <img 
                    src={selectedTemplate.imageUrl} 
                    alt={selectedTemplate.name}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <div className="text-6xl mb-4">🎨</div>
                    <p>暂无图片预览</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}