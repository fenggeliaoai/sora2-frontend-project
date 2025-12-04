'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useServiceConfig, useServiceUrl, useConfig } from '@/utils/configContext';
import { getEffectiveApiConfigSync } from '@/utils/localConfig';
import VideoForm from './components/VideoForm';
import TaskList from './components/TaskList';
import VideoModal from './components/VideoModal';

// 错误边界组件
function Sora2ErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <div 
      onError={(e: any) => {
        // 阻止错误冒泡
        e.preventDefault();
      }}
    >
      {children}
    </div>
  );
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
  // 获取主API地址
  const mainApiConfig = useServiceConfig('main_api');
  
  // 获取AI聚合平台地址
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
  // const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  // const [taskStatus, setTaskStatus] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  // 并发任务限制
  const [activeTaskCount, setActiveTaskCount] = useState(0);
  const MAX_CONCURRENT_TASKS = 5;
  
  // 弹窗状态
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [currentVideoRatio, setCurrentVideoRatio] = useState('16/9'); // 当前视频比例
  const [currentTaskPrompt, setCurrentTaskPrompt] = useState(''); // 当前任务的提示词
  
  // 复制提示状态
  const [copySuccess, setCopySuccess] = useState(false);
  const [copyError, setCopyError] = useState('');
  
  // 翻译相关状态
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationSuccess, setTranslationSuccess] = useState(false);
  const [translationError, setTranslationError] = useState('');
  const [translationSupported, setTranslationSupported] = useState(false);
  const [translationResult, setTranslationResult] = useState('');
  
  // 任务列表状态
  const [taskList, setTaskList] = useState<Array<{
    id: string;
    prompt: string;
    prompt_content?: string; // 完整提示词
    prompt_summary?: string; // 提示词摘要
    status: string;
    progress: number;
    model: string;
    size: string;
    seconds: string;
    video_url?: string;
    error?: string;
    error_message?: string; // 详细错误信息
    created_at?: number;
    aspectRatio?: string; // 视频比例
  }>>([]);

  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(9);
  
  // 错误提示状态
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // 图片识别相关状态
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [showPromptsModal, setShowPromptsModal] = useState(false);
  
  // 智能生成弹窗翻译状态
  const [promptTranslations, setPromptTranslations] = useState<Record<number, string>>({});
  const [translatingPrompts, setTranslatingPrompts] = useState<Record<number, boolean>>({});
  
  // 优化弹窗翻译状态
  const [optimizedTranslations, setOptimizedTranslations] = useState<Record<number, string>>({});
  const [translatingOptimized, setTranslatingOptimized] = useState<Record<number, boolean>>({});
  const [generatedPrompts, setGeneratedPrompts] = useState<Array<{
    title: string;
    timeline: Record<string, string>;
    character_subject: string;
    action_description: string;
    dialogue_sound: string;
    background_environment: string;
    background_music: string;
    camera_language: string;
    mood_atmosphere: string;
  }>>([]);

  // 提示词优化相关状态
  const [isOptimizingPrompt, setIsOptimizingPrompt] = useState(false);
  const [showOptimizationModal, setShowOptimizationModal] = useState(false);
  const [optimizedPrompts, setOptimizedPrompts] = useState<Array<{
    title: string;
    content: string;
    improvement_points: string[];
  }>>([]);
  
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
      apiKey: 'sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr'
    };
  };

  // 多语种配置
  const languageList = [
    { code: 'zh-CN', name: '中文', flag: '🇨🇳', priority: 1, chineseName: '中文' },
    { code: 'en-US', name: 'English', flag: '🇺🇸', priority: 2, chineseName: '英文' },
    { code: 'th-TH', name: 'ไทย', flag: '🇹🇭', priority: 3, chineseName: '泰语' },
    { code: 'vi-VN', name: 'Tiếng Việt', flag: '🇻🇳', priority: 4, chineseName: '越南语' },
    { code: 'ms-MY', name: 'Bahasa Melayu', flag: '🇲🇾', priority: 5, chineseName: '马来语' },
    { code: 'id-ID', name: 'Bahasa Indonesia', flag: '🇮🇩', priority: 6, chineseName: '印尼语' },
    { code: 'ja-JP', name: '日本語', flag: '🇯🇵', priority: 7, chineseName: '日语' },
    { code: 'ko-KR', name: '한국어', flag: '🇰🇷', priority: 8, chineseName: '韩语' },
    { code: 'fr-FR', name: 'Français', flag: '🇫🇷', priority: 9, chineseName: '法语' },
    { code: 'de-DE', name: 'Deutsch', flag: '🇩🇪', priority: 10, chineseName: '德语' },
    { code: 'es-ES', name: 'Español', flag: '🇪🇸', priority: 11, chineseName: '西班牙语' },
    { code: 'ru-RU', name: 'Русский', flag: '🇷🇺', priority: 12, chineseName: '俄语' },
    { code: 'ar-SA', name: 'العربية', flag: '🇸🇦', priority: 13, chineseName: '阿拉伯语' }
  ];

  // 获取当前选择的语言信息
  const getCurrentLanguage = () => {
    return languageList.find(lang => lang.code === selectedLanguage) || languageList[0];
  };

  // 获取多语种提示词模板
  const getMultilingualPromptTemplate = (targetLang: any, duration: number, timelineJson: string) => {
    const templates = {
      'zh-CN': {
        intro: `你是一个专业的短视频带货脚本专家，专注于创作突出产品真实性和全方位展示的短视频提示词。请根据提供的图片，生成5个不同风格的${duration}秒短视频带货视频提示词。`,
        coreReq: `【核心要求：手持展示和全方位产品展示】
重点突出以下要素：
1. **手持产品展示** - 人物真实手持产品的画面，突出真实感和亲和力
2. **产品全方位展示** - 360度展示产品，从各个角度呈现产品细节和功能
3. **真实使用场景** - 展示产品在实际使用中的效果和价值`,
        timeReq: `请严格按照${duration}秒的总时长来设计和分配时间线，确保带货内容在${duration}秒内完整呈现。`,
        timeline: `请使用以下时间线分段，确保手持展示和全方位展示占主要部分：\n${timelineJson}`,
        outputFormat: `请严格以JSON数组的格式输出。数组中应包含5个JSON对象，每个对象代表一个完整的短视频带货提示词。`,
        fields: {
          title: "提示词N：[手持展示风格]",
          character_subject: "真实用户形象，手持产品的人物外貌、表情、姿态描述，突出亲和力和可信度。",
          action_description: "重点描述手持产品展示、360度全方位展示、产品细节特写、实际使用动作等。",
          dialogue_sound: "真实的产品介绍声音、使用体验分享、购买引导话语。",
          background_environment: "适合产品展示的真实场景，突出产品实际使用环境。",
          background_music: "轻松愉悦的背景音乐，不抢夺产品展示的主导地位。",
          camera_language: "重点突出手持展示的镜头、产品360度环绕拍摄、细节特写镜头。",
          mood_atmosphere: "真实可信、产品质感突出、激发购买信任感的整体氛围。"
        },
        requirements: [
          "生成5个不同风格的${duration}秒短视频提示词，全部聚焦手持展示。",
          "风格建议：真实用户体验风、产品细节展示风、360度全方位展示风、手持使用演示风、信任感建立风。",
          "**重点**：每个提示词都必须包含手持产品展示和全方位产品展示内容。",
          "时间线严格按照${duration}秒分配，手持展示和产品全方位展示要占60%以上时间。",
          "突出产品的真实性、质感和实际使用价值。",
          "每个镜头都要体现产品的真实感和可信度。"
        ]
      },
      'en-US': {
        intro: `You are a professional short video marketing script expert specializing in creating prompts that highlight product authenticity and comprehensive displays. Based on the provided image, generate 5 different styles of ${duration}-second short video marketing prompts.`,
        coreReq: `【Core Requirements: Hand-held Product Display and 360° Product Showcase】
Focus on the following elements:
1. **Hand-held Product Display** - Real people holding the product, highlighting authenticity and approachability
2. **360° Product Showcase** - Display the product from all angles, showing details and features
3. **Real Usage Scenarios** - Show the product's effectiveness and value in actual use`,
        timeReq: `Please strictly design and allocate timeline according to ${duration} seconds total duration, ensuring marketing content is completely presented within ${duration} seconds.`,
        timeline: `Please use the following timeline segments, ensuring hand-held display and comprehensive showcase occupy the majority:\n${timelineJson}`,
        outputFormat: `Please output strictly in JSON array format. The array should contain 5 JSON objects, each representing a complete short video marketing prompt.`,
        fields: {
          title: "Prompt N: [Hand-held Display Style]",
          character_subject: "Real user image, description of appearance, expression, and posture while holding product, emphasizing approachability and credibility.",
          action_description: "Focus on describing hand-held product display, 360° comprehensive display, product detail close-ups, actual usage actions, etc.",
          dialogue_sound: "Authentic product introduction voice, usage experience sharing, purchase guidance dialogue.",
          background_environment: "Real scenarios suitable for product display, highlighting actual usage environment.",
          background_music: "Relaxing background music that doesn't overshadow the product display.",
          camera_language: "Focus on hand-held display shots, 360° product环绕拍摄, detail close-up shots.",
          mood_atmosphere: "Authentic and trustworthy, product texture prominent, inspiring purchase trust."
        },
        requirements: [
          `Generate 5 different styles of ${duration}-second short video prompts, all focusing on hand-held display.`,
          "Style suggestions: Real user experience style, product detail display style, 360° comprehensive display style, hand-held usage demonstration style, trust-building style.",
          "**Key Point**: Each prompt must include hand-held product display and comprehensive product display content.",
          `Timeline strictly allocated according to ${duration} seconds, hand-held display and comprehensive product showcase should occupy over 60% of the time.`,
          "Highlight product authenticity, texture, and actual usage value.",
          "Every shot should reflect product authenticity and credibility."
        ]
      }
    };

    // 对于东南亚语言，使用英文模板并添加本地化说明
    const southeastAsianLanguages = ['th-TH', 'vi-VN', 'ms-MY', 'id-ID'];
    if (southeastAsianLanguages.includes(targetLang.code)) {
      const template = templates['en-US'];
      return {
        ...template,
        intro: template.intro + `\n\n【Language Requirement】\nPlease generate all output content in ${targetLang.name} language, ensuring complete localization while maintaining professional marketing terminology.`,
        requirements: [
          ...template.requirements,
          `All output must be in ${targetLang.name} language with proper cultural adaptation.`
        ]
      };
    }

    // 对于其他语言，使用英文模板
    if (!templates[targetLang.code as keyof typeof templates]) {
      const template = templates['en-US'];
      return {
        ...template,
        intro: template.intro + `\n\n【Language Requirement】\nPlease generate all output content in ${targetLang.name} language.`,
        requirements: [
          ...template.requirements,
          `All output must be in ${targetLang.name} language.`
        ]
      };
    }

    return templates[targetLang.code as keyof typeof templates];
  };

  // 获取本地API配置
  const getLocalApiConfig = () => {
    // 直接从配置文件获取API配置
    const apiConfig = getEffectiveApiConfigSync();
    return {
      baseUrl: apiConfig.baseUrl,
      timeout: apiConfig.timeout
    };
  };

  // 创建Sora2视频任务记录
  const createVideoTaskRecord = async (taskId: string) => {
    try {
      const localConfig = getLocalApiConfig();
      const token = localStorage.getItem('token');
      
      if (!token) {
        console.warn('⚠️ 用户未登录，跳过创建任务记录');
        return null;
      }
      
      const requestData = {
        task_id: taskId,
        model_name: model,
        resolution: size,
        video_duration: parseInt(seconds),
        prompt_content: prompt,
        title: prompt.substring(0, 50) + (prompt.length > 50 ? '...' : ''),
        video_url: '',
        video_size: 0,
        aspect_ratio: getAspectRatio(size),
        watermark: watermark
      };

      console.log('📤 准备发送数据库请求:', {
        url: `${localConfig.baseUrl}/api/sora2/videos`,
        hasToken: !!token,
        tokenLength: token.length,
        tokenPrefix: token.substring(0, 20) + '...',
        requestData: JSON.stringify(requestData, null, 2)
      });

      const response = await fetch(`${localConfig.baseUrl}/api/sora2/videos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });

      console.log('📥 数据库API响应状态:', {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });

      if (!response.ok) {
        // 尝试读取错误响应内容
        let errorText = '';
        try {
          errorText = await response.text();
          console.error('❌ 数据库API错误响应:', {
            status: response.status,
            statusText: response.statusText,
            responseBody: errorText
          });
        } catch (e) {
          errorText = '无法读取错误响应';
        }
        
        console.warn('⚠️ 创建任务记录失败:', {
        status: response.status,
        errorText: errorText.substring(0, 200) // 限制错误信息长度
      });
      return null; // 返回null而不是抛出错误
      }

      const result = await response.json();
      console.log('✅ 任务记录创建成功:', result);
      return result;
    } catch (error) {
      console.warn('⚠️ 创建任务记录异常，但不影响主要功能:', {
        errorMessage: error instanceof Error ? error.message : String(error),
        taskId: taskId.substring(0, 8)
      });
      // 不抛出错误，允许继续执行主要功能
      return null;
    }
  };

  // 更新Sora2视频任务状态
  const updateVideoTaskStatus = async (taskId: string, status: string, data: any = {}) => {
    try {
      const localConfig = getLocalApiConfig();
      const token = localStorage.getItem('token');
      
      console.log(`🔄 开始更新任务状态 ${taskId.substring(0, 8)}:`, {
        newStatus: status,
        updateData: data
      });
      
      // 如果没有token，直接返回不抛出错误
      if (!token) {
        console.warn('⚠️ 未找到token，跳过任务状态更新');
        return null;
      }
      
      const updateData = {
        status,
        ...data
      };

      console.log('📡 发送状态更新请求到:', `${localConfig.baseUrl}/api/sora2/videos/${taskId}`);
      console.log('📦 更新数据:', updateData);

      const response = await fetch(`${localConfig.baseUrl}/api/sora2/videos/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      });

      console.log('📡 状态更新响应:', response.status);

      if (!response.ok) {
        // 不抛出错误，只记录警告
        const errorText = await response.text();
        console.warn('⚠️ 更新任务状态失败:', {
          status: response.status,
          taskId: taskId.substring(0, 8),
          updateData,
          errorText: errorText
        });
        return null;
      }

      const result = await response.json();
      console.log('✅ 任务状态更新成功!', {
        taskId: taskId.substring(0, 8),
        newStatus: status,
        result: result
      });
      return result;
    } catch (error) {
      // 不抛出错误，防止页面崩溃
      console.warn('⚠️ 更新任务状态异常，但不影响页面功能:', {
        errorMessage: error instanceof Error ? error.message : String(error),
        taskId: taskId.substring(0, 8),
        status: status,
        updateData: data
      });
      return null;
    }
  };

  // 获取用户历史视频任务
  const fetchUserVideoHistory = async () => {
    try {
      const localConfig = getLocalApiConfig();
      const token = localStorage.getItem('token');

      console.log('🔍 开始获取历史视频任务...');
      console.log('📡 请求地址:', `${localConfig.baseUrl}/api/sora2/videos?limit=50`);
      console.log('🔑 Token状态:', token ? '已找到' : '未找到');
      
      const response = await fetch(`${localConfig.baseUrl}/api/sora2/videos?limit=50`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      console.log('📡 历史任务查询响应状态:', response.status);

      if (!response.ok) {
        console.warn(`⚠️ 获取历史任务失败: ${response.status}，但页面继续运行`);
        console.warn('⚠️ 响应文本:', await response.text());
        setTaskList([]);
        return;
      }

      const result = await response.json();
      console.log('✅ 历史任务获取成功!');
      console.log('📊 返回的数据结构:',result);
      
      // 将数据库记录转换为当前页面需要的格式
      const historicalTasks = result.data.videos.map((video: any) => {
        console.log(`📋 处理历史任务 ${video.task_id?.substring(0, 8)}:`, {
          status: video.status,
          progress: video.progress,
          model: video.model_name,
          hasVideoUrl: !!video.video_url,
          hasError: !!video.error_message,
          errorMessage: video.error_message ? video.error_message.substring(0, 100) + '...' : null,
          createdAt: video.created_at
        });
        
        return {
          id: video.task_id,
          prompt: video.prompt_content || video.prompt_summary, // 优先使用完整提示词，回退到摘要
          prompt_content: video.prompt_content, // 保存完整提示词
          prompt_summary: video.prompt_summary, // 保存摘要
          status: video.status,
          progress: video.progress,
          model: video.model_name,
          size: video.resolution,
          seconds: video.video_duration,
          video_url: video.video_url,
          error: video.error_message || video.error, // 兼容旧字段
          error_message: video.error_message, // 新的错误信息字段
          created_at: new Date(video.created_at).getTime() / 1000,
          aspectRatio: video.aspect_ratio || getAspectRatio(video.resolution)
        };
      });

      // 合并历史任务到当前任务列表（只保留未完成的活跃任务）
      setTaskList(prev => {
        const activeTasks = prev.filter(task => task.status !== 'completed' && task.status !== 'failed');
        return [...historicalTasks.slice(0, 10), ...activeTasks]; // 最多显示10个历史任务
      });
      
    } catch (error) {
      console.error('❌ 获取历史任务失败:', error);
      // 不影响主要功能，只记录错误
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

  // 页面初始化时获取历史任务
  useEffect(() => {
    // 延迟一点时间获取历史任务，确保token已经设置
    const timer = setTimeout(() => {
      fetchUserVideoHistory();
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  // 为每个任务创建独立的轮询
  useEffect(() => {
    const intervals: NodeJS.Timeout[] = [];
    
    taskList.forEach(task => {
      if (task.status === 'completed' || task.status === 'failed') return;
      
      const interval = setInterval(async () => {
        try {
          const apiConfig = getApiConfig();
          console.log(`🔄 轮询任务状态 ${task.id.substring(0, 8)} - 当前状态: ${task.status}, 进度: ${task.progress}%`);
          
          const response = await fetch(`${apiConfig.baseUrl}/v1/videos/${task.id}`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${apiConfig.apiKey}`,
              'Content-Type': 'application/json',
            },
          });

          console.log(`📡 任务 ${task.id.substring(0, 8)} 状态查询响应: ${response.status}`);

          if (response.ok) {
            const result = await response.json();
            console.log(`🎯 任务 ${task.id.substring(0, 8)} 原始API返回数据:`, JSON.stringify(result, null, 2));
            console.log(`🎯 任务 ${task.id.substring(0, 8)} 关键字段检查:`, {
              status: result.status,
              statusType: typeof result.status,
              completed: result.status === 'completed',
              failed: result.status === 'failed',
              progress: result.progress,
              hasVideoUrl: !!result.video_url,
              videoUrlLength: result.video_url ? result.video_url.length : 0,
              hasError: !!result.error,
              errorType: typeof result.error,
              errorMessage: (() => {
                if (typeof result.error === 'string') return result.error;
                if (result.error && typeof result.error === 'object' && result.error.message) return result.error.message;
                return null;
              })(),
              hasErrorMessage: !!result.error_message
            });
            console.log(`📊 任务 ${task.id.substring(0, 8)} 最新状态:`, {
              status: result.status,
              progress: result.progress,
              hasVideoUrl: !!result.video_url,
              error: result.error,
              video_url: result.video_url,
              model: result.model,
              size: result.size,
              seconds: result.seconds,
              created_at: result.created_at,
              completed_at: result.completed_at,
              object: result.object
            });
            
            // 更新任务列表中的对应任务
            setTaskList(prev => {
              const updated = prev.map(t => 
                t.id === task.id 
                  ? { 
                      ...t, 
                      status: result.status, 
                      progress: result.progress !== undefined ? result.progress : (result.status === 'completed' ? 100 : t.progress),
                      video_url: result.video_url,
                      error: result.error,
                      error_message: (() => {
                try {
                  if (result.error_message) return result.error_message;
                  if (typeof result.error === 'string') return result.error;
                  if (result.error && typeof result.error === 'object' && result.error.message) return result.error.message;
                  return null;
                } catch (e) {
                  console.warn('解析error_message失败:', e);
                  return null;
                }
              })(),
                      seconds: result.seconds || t.seconds, // 更新视频时长
                      model: result.model || t.model // 更新模型信息
                    }
                  : t
              );
              
              // 统计活跃任务数量
              const activeCount = updated.filter(t => 
                t.status !== 'completed' && t.status !== 'failed'
              ).length;
              setActiveTaskCount(activeCount);
              
              return updated;
            });

            // 如果任务完成，显示成功提示
            if (result.status === 'completed') {
              console.log(`🎉 任务 ${task.id.substring(0, 8)} 检测到完成状态!`);
              console.log(`📹 视频URL: ${result.video_url ? '已生成' : '未找到'}`);
              console.log(`📊 准备更新数据库，任务ID: ${task.id}`);
              
              // 更新数据库中的任务状态 - 只有在任务完成或失败时才更新
              try {
                // 确定进度值：优先使用API返回的progress，如果没有且status为completed则设为100
                const progressValue = result.progress !== undefined ? result.progress : 100;
                
                console.log(`🔄 调用数据库更新函数...`);
                const updateResult = await updateVideoTaskStatus(task.id, 'completed', {
                  progress: progressValue,
                  video_url: result.video_url,
                  video_size: 0, // 可以从结果中获取实际大小
                  completed_at: result.completed_at, // 如果有完成时间也保存
                  video_duration: result.seconds || result.video_duration || 10
                });
                console.log(`📊 数据库更新函数返回结果:`, updateResult);
                
                if (updateResult) {
                  console.log(`✅ 任务 ${task.id.substring(0, 8)} 数据库状态已更新为完成`);
                } else {
                  console.warn(`⚠️ 任务 ${task.id.substring(0, 8)} 数据库更新返回null，但页面正常显示`);
                }
              } catch (updateError) {
                console.error(`❌ 更新任务 ${task.id.substring(0, 8)} 状态发生异常:`, updateError);
                console.error(`❌ 异常详情:`, {
                  message: updateError.message,
                  stack: updateError.stack,
                  taskId: task.id
                });
              }
              
            } else if (result.status === 'failed') {
              let errorMessage = '未知错误';
              try {
                if (typeof result.error === 'string') {
                  errorMessage = result.error;
                } else if (result.error && typeof result.error === 'object' && result.error.message) {
                  errorMessage = result.error.message;
                } else if (result.error_message) {
                  errorMessage = result.error_message;
                } else {
                  errorMessage = '视频生成失败，请稍后重试';
                }
              } catch (parseError) {
                console.warn('解析错误信息失败:', parseError);
                errorMessage = '错误信息解析失败';
              }
              
              console.error(`❌ 任务 ${task.id.substring(0, 8)} 失败:`, errorMessage);
              console.log(`🔄 开始更新数据库失败状态...`);
              showErrorToastMessage(`视频生成失败: ${errorMessage}`);
              
              // 立即更新前端任务列表的错误信息
              setTaskList(prev => {
                const updated = prev.map(t => 
                  t.id === task.id 
                    ? { 
                        ...t, 
                        status: 'failed',
                        error: result.error,
                        error_message: errorMessage
                      }
                    : t
                );
                return updated;
              });
              
              // 更新数据库中的任务状态为失败
              try {
                const updateResult = await updateVideoTaskStatus(task.id, 'failed', {
                  error_message: errorMessage,
                  error: result.error // 保留原始错误对象
                });
                if (updateResult) {
                  console.log(`✅ 任务 ${task.id.substring(0, 8)} 失败状态已更新到数据库`);
                } else {
                  console.warn(`⚠️ 任务 ${task.id.substring(0, 8)} 失败状态数据库更新失败`);
                }
              } catch (updateError) {
                console.warn(`⚠️ 更新任务 ${task.id.substring(0, 8)} 失败状态异常，但不影响页面功能:`, updateError);
              }
            } else {
              // 显示进行中的状态变化
              const newProgress = result.progress !== undefined ? result.progress : (result.status === 'completed' ? 100 : task.progress);
              if (result.status !== task.status || newProgress !== task.progress) {
                console.log(`⏳ 任务 ${task.id.substring(0, 8)} 状态更新:`, {
                  oldStatus: task.status,
                  newStatus: result.status,
                  oldProgress: task.progress,
                  newProgress: newProgress,
                  hasVideoUrl: !!result.video_url,
                  model: result.model,
                  // 检查是否可能是其他完成状态
                  isVideoReady: result.video_url && result.video_url.length > 0,
                  shouldUpdateDb: result.video_url && result.video_url.length > 0 && (result.status !== 'completed' && result.status !== 'failed')
                });
              }
              
              // 检查：如果有视频URL但状态不是completed，强制更新数据库
              if (result.video_url && result.video_url.length > 0 && result.status !== 'completed' && result.status !== 'failed' && task.status !== 'completed') {
                console.log(`🚨 任务 ${task.id.substring(0, 8)} 有视频URL但状态不是completed，强制更新数据库!`);
                console.log(`🚨 当前状态: ${result.status}, 实际应该是completed`);
                
                try {
                  const updateResult = await updateVideoTaskStatus(task.id, 'completed', {
                    progress: 100,
                    video_url: result.video_url,
                    video_size: 0,
                    completed_at: result.completed_at,
                    video_duration: result.seconds || result.video_duration || 10
                  });
                  console.log(`🚨 强制数据库更新结果:`, updateResult);
                  
                  if (updateResult) {
                    console.log(`✅ 任务 ${task.id.substring(0, 8)} 强制数据库更新成功`);
                  }
                } catch (forceUpdateError) {
                  console.error(`❌ 强制更新任务 ${task.id.substring(0, 8)} 状态异常:`, forceUpdateError);
                }
              }
            }
            // 移除了 in_progress 状态的数据库更新，减少不必要的API调用
          }
        } catch (error) {
          console.warn(`⚠️ 查询任务 ${task.id.substring(0, 8)} 状态异常:`, {
            errorType: error instanceof Error ? error.constructor.name : 'Unknown',
            errorMessage: error instanceof Error ? error.message : String(error),
            taskId: task.id.substring(0, 8),
            currentStatus: task.status
          });
          // 不进行任何操作，防止崩溃
        }
      }, 3000); // 每3秒查询一次
      
      intervals.push(interval);
    });

    return () => {
      intervals.forEach(interval => clearInterval(interval));
    };
  }, [taskList]);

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

  // 显示错误提示
  const showErrorToastMessage = (message: string) => {
    setErrorMessage(message);
    setShowErrorToast(true);
  };

  // 根据分辨率计算视频比例
  const getAspectRatio = (size: string): string => {
    switch (size) {
      case '1280x720':
        return '16/9';
      case '720x1280':
        return '9/16';
      case '1792x1024':
        return '16/9';
      case '1024x1792':
        return '9/16';
      default:
        return '16/9';
    }
  };

  // 生成视频
  const handleGenerateVideo = async () => {
    if (!prompt.trim()) {
      showErrorToastMessage('请输入视频描述');
      return;
    }

    // 检查并发任务限制
    if (activeTaskCount >= MAX_CONCURRENT_TASKS) {
      showErrorToastMessage(`当前有 ${activeTaskCount} 个任务正在进行，请稍后再提交新任务`);
      return;
    }

    setIsGenerating(true);
    
    // 打印调试信息
    console.log('🎬 视频生成参数:', {
      model,
      prompt: prompt.substring(0, 100) + '...',
      size,
      seconds: seconds.toString(),
      language: getCurrentLanguage().name,
      watermark: watermark.toString(),
      activeTaskCount,
      maxConcurrent: MAX_CONCURRENT_TASKS
    });
    
    const formData = new FormData();
    formData.append('model', model);
    formData.append('prompt', prompt);
    formData.append('size', size);
    formData.append('seconds', seconds.toString());
    formData.append('watermark', watermark.toString());
      
    if (referenceImage) {
      formData.append('input_reference', referenceImage);
    }

    try {
      const apiConfig = getApiConfig();
      console.log('🎬 开始生成视频，使用API配置:', {
        baseUrl: apiConfig.baseUrl,
        hasApiKey: !!apiConfig.apiKey,
        prompt: prompt.substring(0, 100) + '...'
      });
      
      const response = await fetch(`${apiConfig.baseUrl}/v1/videos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        // setCurrentTaskId(result.id);
        // setTaskStatus(result);
        
        // 添加到任务列表
        console.log('📝 API返回的任务数据:', {
          ...result,
          seconds: result.seconds, // 确认API返回的秒数
          requestedSeconds: seconds // 用户请求的秒数
        });
        
        const newTask = {
          id: result.id,
          prompt: prompt.substring(0, 50) + (prompt.length > 50 ? '...' : ''),
          prompt_content: prompt, // 保存完整提示词
          prompt_summary: prompt.substring(0, 500) + (prompt.length > 500 ? '...' : ''), // 保存摘要
          status: result.status,
          progress: result.progress || 0,
          model: result.model,
          size: result.size,
          seconds: result.seconds,
          created_at: result.created_at,
          aspectRatio: getAspectRatio(size)
        };
        setTaskList(prev => [newTask, ...prev]);
        
        // 更新活跃任务数量
        setActiveTaskCount(prev => prev + 1);
        
        console.log('✅ 任务创建成功:', result);
        
        // 创建数据库记录
        try {
          await createVideoTaskRecord(result.id);
          console.log('✅ 数据库记录创建成功');
        } catch (dbError) {
          console.error('❌ 创建数据库记录失败:', {
            databaseError: dbError,
            taskId: result.id,
            taskStatus: result.status,
            taskModel: result.model,
            taskSize: result.size,
            localApiConfig: getLocalApiConfig(),
            userToken: localStorage.getItem('token') ? '存在' : '不存在'
          });
          
          // 不影响主要功能，但记录错误
          showErrorToastMessage('视频提交成功，但数据库记录创建失败');
        }
        
        // 保留提示词内容，不清空输入框
        // 不自动清空图片，让用户自己选择
        // setReferenceImage(null);
        
        // 显示成功提示
        setTimeout(() => {
          showErrorToastMessage('任务提交成功！您可以继续提交新任务');
        }, 500);
        
      } else {
        const errorText = await response.text();
        console.warn(`⚠️ HTTP ${response.status}: ${errorText.substring(0, 100)}`);
        showErrorToastMessage('任务提交遇到问题，请稍后重试');
        return;
      }
    } catch (error: any) {
      console.warn('⚠️ 创建视频任务异常，但不影响页面功能:', error);
      const errorMessage = error?.message || '未知错误';
      showErrorToastMessage('视频生成遇到问题，请稍后重试: ' + errorMessage.substring(0, 100));
      setIsGenerating(false);
    } finally {
      // 无论成功失败，都重置生成状态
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
      const selectedSeconds = parseInt(seconds); // 获取当前选择的视频秒数
      
      // 步骤1: 上传图片文件
      console.log('📤 开始上传图片文件...');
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
      console.warn(`⚠️ 图片上传失败: ${uploadResponse.status}`);
      showErrorToastMessage('图片上传失败，请重试');
      return;
    }

      const uploadResult = await uploadResponse.json();
      console.log('✅ 图片上传成功:', uploadResult);
      
      const imageUrl = uploadResult.url;
      
      // 步骤2: 使用大模型分析图片
      console.log('🤖 开始分析图片生成提示词...', { targetDuration: selectedSeconds });
      
      // 根据视频时长动态生成时间线分段
      const generateTimelineSegments = (duration: number) => {
        if (duration <= 4) {
          return {
            "0-1s": "开场画面和初始状态的详细描述。",
            "1-2s": "动作发展和转场的详细描述。",
            "2-3s": "高潮或重点展示的详细描述。",
            "3-4s": "结尾收尾的详细描述。"
          };
        } else if (duration <= 10) {
          return {
            "0-2s": "开场画面和初始状态的详细描述。",
            "2-4s": "动作发展和转场的详细描述。",
            "4-6s": "高潮或重点展示的详细描述。",
            "6-8s": "结局转折或持续发展的详细描述。",
            "8-10s": "结尾收尾的详细描述。"
          };
        } else if (duration <= 25) {
          return {
            "0-3s": "开场画面和初始状态的详细描述。",
            "3-7s": "动作发展和转场的详细描述。",
            "7-12s": "高潮或重点展示的详细描述。",
            "12-17s": "结局转折或持续发展的详细描述。",
            "17-22s": "收尾准备和状态变化的详细描述。",
            "22-25s": "最终画面和结尾收尾的详细描述。"
          };
        } else {
          // 超过25秒的情况
          const segments = Math.ceil(duration / 5);
          const timeline: Record<string, string> = {};
          for (let i = 0; i < segments; i++) {
            const start = i * 5;
            const end = Math.min((i + 1) * 5, duration);
            timeline[`${start}-${end}s`] = `第${i+1}个关键情节的详细描述。`;
          }
          return timeline;
        }
      };
      
      const timelineSegments = generateTimelineSegments(selectedSeconds);
      const timelineJson = JSON.stringify(timelineSegments, null, 2);
      
      // 获取当前选择语言的提示词模板
      const currentLang = getCurrentLanguage();
      const promptTemplate = getMultilingualPromptTemplate(currentLang, selectedSeconds, timelineJson);
      
      // 构建完整的提示词
      const fullPrompt = `${promptTemplate.intro}

${promptTemplate.coreReq}

${promptTemplate.timeReq}

${promptTemplate.timeline}

【Output Format Requirements】
${promptTemplate.outputFormat}

\`\`\json
[
  {
    "title": "${promptTemplate.fields.title}",
    "timeline": ${timelineJson.replace(/"/g, '\\"')},
    "character_subject": "${promptTemplate.fields.character_subject}",
    "action_description": "${promptTemplate.fields.action_description}",
    "dialogue_sound": "${promptTemplate.fields.dialogue_sound}",
    "background_environment": "${promptTemplate.fields.background_environment}",
    "background_music": "${promptTemplate.fields.background_music}",
    "camera_language": "${promptTemplate.fields.camera_language}",
    "mood_atmosphere": "${promptTemplate.fields.mood_atmosphere}"
  }
]
\`\`\

【Generation Requirements】
${promptTemplate.requirements.map((req: string, index: number) => `${index + 1}. ${req}`).join('\n')}`;
      
      const analysisPrompt = {
        model: "gemini-2.5-pro",
        stream: false,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: fullPrompt
              },
              {
                type: "image_url",
                image_url: {
                  url: imageUrl
                }
              }
            ]
          }
        ],
        max_tokens: 4000
      };

      const analysisResponse = await fetch(`${apiConfig.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: JSON.stringify(analysisPrompt),
      });

      if (!analysisResponse.ok) {
      console.warn(`⚠️ 图片分析失败: ${analysisResponse.status}`);
      showErrorToastMessage('图片分析失败，请重试');
      return;
    }

      const analysisResult = await analysisResponse.json();
      console.log('✅ 图片分析成功:', analysisResult);
      
      // 步骤3: 解析返回的提示词
      const content = analysisResult.choices[0].message.content;
      
      // 提取JSON部分
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      if (!jsonMatch) {
        console.warn('⚠️ 无法从返回结果中提取JSON数据，使用备用方案');
        const plainTextPrompts = content.split('\n').filter((line: string) => line.trim()).slice(0, 3);
        const promptsData = plainTextPrompts.map((text: string, index: number) => ({
          title: `提示词 ${index + 1}`,
          timeline: { '0s': text.trim() },
          character_subject: '根据图片分析生成',
          action_description: text.trim(),
          dialogue_sound: '',
          background_environment: '根据图片内容',
          background_music: '',
          camera_language: '自动构图',
          mood_atmosphere: '基于图片氛围'
        }));
        setGeneratedPrompts(promptsData);
        setShowPromptsModal(true);
        return;
      }
      
      let promptsData;
      try {
        promptsData = JSON.parse(jsonMatch[1]);
        console.log('📝 解析出的提示词:', promptsData);
      } catch (parseError) {
        console.warn('⚠️ JSON解析失败，尝试修复格式:', parseError);
        
        try {
          // 尝试修复常见的JSON格式问题
          let fixedJson = jsonMatch[1]
            // 先移除代码块标记
            .replace(/```json\s*/gi, '')
            .replace(/```\s*$/gi, '')
            // 修复常见的JSON格式问题
            .replace(/'/g, '"') // 将单引号替换为双引号
            .replace(/(\w+):/g, '"$1":') // 确保属性名有引号
            // 修复缺失的逗号
            .replace(/}\s*{/g, '},{')
            .replace(/]\s*{/g, '],{')
            // 修复多余逗号
            .replace(/,\s*}/g, '}')
            .replace(/,\s*]/g, ']')
            // 修复换行符问题
            .replace(/\n\s*/g, '')
            .trim();
          
          console.log('🔧 尝试修复后的JSON:', fixedJson.substring(0, 200) + '...');
          
          promptsData = JSON.parse(fixedJson);
          console.log('📝 修复后的JSON解析成功:', promptsData);
          
        } catch (secondError) {
          console.warn('⚠️ JSON修复仍然失败，使用备用方案:', secondError);
          
          try {
            // 尝试更激进的修复方式
            let aggressiveFixedJson = jsonMatch[1]
              // 移除所有代码块标记
              .replace(/```/g, '')
              // 提取数组部分
              .match(/\[[\s\S]*\]/)?.[0] || jsonMatch[1];
            
            if (aggressiveFixedJson) {
              aggressiveFixedJson = aggressiveFixedJson
                .replace(/(\w+):/g, '"$1":')
                .replace(/'/g, '"')
                .trim();
              
              console.log('🔧 激进修复JSON:', aggressiveFixedJson.substring(0, 200) + '...');
              promptsData = JSON.parse(aggressiveFixedJson);
              console.log('📝 激进修复成功:', promptsData);
            } else {
              throw new Error('无法提取有效的JSON结构');
            }
            
          } catch (thirdError) {
            console.warn('⚠️ 所有JSON修复尝试都失败，使用纯文本备用方案:', thirdError);
            
            // 最后的备用方案：直接使用原始文本作为提示词
            const plainTextPrompts = jsonMatch[1]
              .split('\n')
              .filter((line: string) => line.trim() && !line.includes('```'))
              .slice(0, 5);
            
            promptsData = plainTextPrompts.map((text: string, index: number) => {
              const cleanText = text.replace(/^\d+\.\s*/, '').trim();
              return {
                title: `提示词 ${index + 1}: ${cleanText.substring(0, 30)}...`,
                timeline: {
                  "0-2s": "开场展示产品整体",
                  "2-4s": "展示产品使用场景",
                  "4-6s": "特写展示产品细节",
                  "6-8s": "展示产品效果",
                  "8-10s": "结尾展示品牌信息"
                },
                character_subject: "产品展示模特",
                action_description: cleanText || "自然展示产品特色",
                dialogue_sound: "背景音乐和音效",
                background_environment: "简洁的展示环境",
                background_music: "轻快的背景音乐",
                camera_language: "多角度拍摄",
                mood_atmosphere: "专业的氛围"
              };
            });
            
            console.log('📝 使用备用文本方案:', promptsData);
          }
        }
      }
      
      // 最终验证：确保promptsData是有效格式
      if (!promptsData || typeof promptsData !== 'object') {
        console.warn('⚠️ promptsData格式无效，使用默认格式');
        promptsData = [
          {
            title: '默认视频提示词',
            timeline: {
              "0-2s": "开场展示产品整体外观和特色",
              "2-4s": "中景展示产品使用场景", 
              "4-6s": "特写展示产品细节和质感",
              "6-8s": "展示产品带来的效果和体验",
              "8-10s": "结尾展示品牌信息和产品卖点"
            },
            character_subject: "产品展示模特或用户形象",
            action_description: "自然地展示产品的使用方法和效果",
            dialogue_sound: "背景音乐和产品相关的音效",
            background_environment: "简洁明亮的展示环境",
            background_music: "轻快积极的背景音乐",
            camera_language: "多角度拍摄，突出产品特色",
            mood_atmosphere: "专业、真实、有吸引力"
          }
        ];
      }
      
      // 如果是数组，确保每个元素都有所有必需字段
      if (Array.isArray(promptsData)) {
        promptsData = promptsData.map((item: any, index: number) => ({
          title: item.title || `提示词 ${index + 1}`,
          timeline: item.timeline || {
            "0-2s": "开场展示产品整体",
            "2-4s": "展示产品使用场景",
            "4-6s": "特写展示产品细节",
            "6-8s": "展示产品效果",
            "8-10s": "结尾展示品牌信息"
          },
          character_subject: item.character_subject || "产品展示模特",
          action_description: item.action_description || "自然展示产品特色",
          dialogue_sound: item.dialogue_sound || "背景音乐和音效",
          background_environment: item.background_environment || "简洁的展示环境",
          background_music: item.background_music || "轻快的背景音乐",
          camera_language: item.camera_language || "多角度拍摄",
          mood_atmosphere: item.mood_atmosphere || "专业的氛围"
        }));
      }
      
      console.log('✅ 最终promptsData格式验证通过:', promptsData);
      setGeneratedPrompts(promptsData);
      setShowPromptsModal(true);
      
    } catch (error: any) {
      console.error('图片识别失败:', error);
      
      // 确保即使出错也不会崩溃，提供默认的提示词
      const fallbackPrompts = [
        {
          title: '默认视频提示词',
          timeline: {
            "0-2s": "开场展示产品整体外观和特色",
            "2-4s": "中景展示产品使用场景",
            "4-6s": "特写展示产品细节和质感",
            "6-8s": "展示产品带来的效果和体验",
            "8-10s": "结尾展示品牌信息和产品卖点"
          },
          character_subject: "产品展示模特或用户形象",
          action_description: "自然地展示产品的使用方法和效果",
          dialogue_sound: "背景音乐和产品相关的音效",
          background_environment: "简洁明亮的展示环境",
          background_music: "轻快积极的背景音乐",
          camera_language: "多角度拍摄，突出产品特色",
          mood_atmosphere: "专业、真实、有吸引力"
        }
      ];
      
      try {
        setGeneratedPrompts(fallbackPrompts);
        setShowPromptsModal(true);
        console.log('🔄 使用默认提示词作为备用方案');
      } catch (setStateError) {
        console.error('设置状态也失败了:', setStateError);
        // 最后的兜底：只显示错误消息
        showErrorToastMessage('图片识别遇到问题，请手动输入提示词');
      }
    } finally {
      setIsAnalyzingImage(false);
    }
  };

  // 选择生成的提示词
  const handleSelectPrompt = (prompt: any) => {
    // 将选中的提示词转换为简洁的描述文本
    const promptText = `${prompt.title}\n\n时间线：\n${Object.entries(prompt.timeline).map(([time, desc]) => `${time}: ${desc}`).join('\n')}\n\n人物描述：${prompt.character_subject}\n\n动作描述：${prompt.action_description}\n\n背景环境：${prompt.background_environment}\n\n摄影语言：${prompt.camera_language}\n\n氛围情绪：${prompt.mood_atmosphere}`;
    
    setPrompt(promptText);
    setShowPromptsModal(false);
    showErrorToastMessage('提示词已填入视频描述框');
  };

  // 优化提示词
  const handleOptimizePrompt = async () => {
    if (!prompt.trim()) {
      showErrorToastMessage('请先输入要优化的提示词');
      return;
    }

    setIsOptimizingPrompt(true);
    
    try {
      const apiConfig = getApiConfig();
      const selectedSeconds = parseInt(seconds); // 获取当前选择的视频秒数
      
      console.log('🔧 开始优化提示词...', { 
        originalPrompt: prompt.substring(0, 100) + '...',
        targetDuration: selectedSeconds 
      });
      
      // 根据视频时长动态生成短视频带货优化建议
      const getDurationSpecificAdvice = (duration: number) => {
        if (duration <= 10) {
          return "提示词应该聚焦核心卖点，节奏紧凑，适合快速产品展示和购买引导。重点突出产品外观和核心功能。";
        } else if (duration <= 15) {
          return "提示词可以包含产品使用场景和效果展示，适合展示产品价值和用户体验。增加购买引导内容。";
        } else {
          return "提示词应该包含完整的产品展示流程，突出产品优势、使用效果和购买价值。增加用户证言和促销元素。";
        }
      };
      
      const durationAdvice = getDurationSpecificAdvice(selectedSeconds);
      const currentLang = getCurrentLanguage();
      
      // 根据语言构建优化提示词
      const getOptimizationPrompt = (targetLang: any) => {
        if (targetLang.code === 'zh-CN') {
          return `你是一个专业的短视频带货提示词优化专家。请分析并优化用户提供的Sora视频提示词，使其更加适合短视频带货，提升产品吸引力和购买转化率。

【重要：语言要求】
所有输出必须使用中文！包括提示词内容、标题和改进点描述。

【当前提示词】
${prompt}

【视频时长要求】
${selectedSeconds}秒

【时长特定建议】
${durationAdvice}

【优化要求】
1. 保持原意的同时，让提示词更适合短视频带货场景
2. 突出产品卖点和购买引导元素
3. 增加产品展示和使用效果的具体描述
4. 优化时间节奏，确保带货重点在${selectedSeconds}秒内突出
5. 增强激发购买欲望的视觉效果和氛围
6. 【关键】所有优化后的提示词内容必须使用中文`;
        } else {
          return `You are a professional short video marketing prompt optimization expert. Please analyze and optimize the user-provided Sora video prompt to make it more suitable for short video marketing, enhancing product appeal and purchase conversion rate.

【Important: Language Requirement】
All output must be in ${targetLang.name}! Including prompt content, titles, and improvement descriptions.

【Current Prompt】
${prompt}

【Video Duration Requirement】
${selectedSeconds} seconds

【Duration-Specific Advice】
${durationAdvice}

【Optimization Requirements】
1. While maintaining the original meaning, make the prompt more suitable for short video marketing scenarios
2. Highlight product selling points and purchase guidance elements
3. Add specific descriptions of product display and usage effects
4. Optimize timing to ensure marketing highlights stand out within ${selectedSeconds} seconds
5. Enhance visual effects and atmosphere that stimulate purchase desire
6. 【Key】All optimized prompt content must be in ${targetLang.name}`;
        }
      };
      
      const optimizationPrompt = {
        model: "gemini-2.5-pro",
        stream: false,
        messages: [
          {
            role: "user",
            content: getOptimizationPrompt(currentLang) + `

【Output Format Requirements】
Please output strictly in JSON array format, containing 4 optimized versions:

\`\`\`json
[
  {
    "title": "${currentLang.code === 'zh-CN' ? '优化版本1：[手持展示特色]' : 'Optimized Version 1: [Hand-held Display Feature]'}",
    "content": "${currentLang.code === 'zh-CN' ? '完整的优化后提示词内容，必须全部使用中文描述...' : 'Complete optimized prompt content, must be fully described in ' + currentLang.name + '...'}",
    "improvement_points": [
      "${currentLang.code === 'zh-CN' ? '中文改进点1的描述' : 'Improvement point 1 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点2的描述' : 'Improvement point 2 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点3的描述' : 'Improvement point 3 description'}"
    ]
  },
  {
    "title": "${currentLang.code === 'zh-CN' ? '优化版本2：[手持展示特色]' : 'Optimized Version 2: [Hand-held Display Feature]'}",
    "content": "${currentLang.code === 'zh-CN' ? '完整的优化后提示词内容，必须全部使用中文描述...' : 'Complete optimized prompt content, must be fully described in ' + currentLang.name + '...'}",
    "improvement_points": [
      "${currentLang.code === 'zh-CN' ? '中文改进点1的描述' : 'Improvement point 1 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点2的描述' : 'Improvement point 2 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点3的描述' : 'Improvement point 3 description'}"
    ]
  },
  {
    "title": "${currentLang.code === 'zh-CN' ? '优化版本3：[手持展示特色]' : 'Optimized Version 3: [Hand-held Display Feature]'}",
    "content": "${currentLang.code === 'zh-CN' ? '完整的优化后提示词内容，必须全部使用中文描述...' : 'Complete optimized prompt content, must be fully described in ' + currentLang.name + '...'}",
    "improvement_points": [
      "${currentLang.code === 'zh-CN' ? '中文改进点1的描述' : 'Improvement point 1 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点2的描述' : 'Improvement point 2 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点3的描述' : 'Improvement point 3 description'}"
    ]
  },
  {
    "title": "${currentLang.code === 'zh-CN' ? '优化版本4：[手持展示特色]' : 'Optimized Version 4: [Hand-held Display Feature]'}",
    "content": "${currentLang.code === 'zh-CN' ? '完整的优化后提示词内容，必须全部使用中文描述...' : 'Complete optimized prompt content, must be fully described in ' + currentLang.name + '...'}",
    "improvement_points": [
      "${currentLang.code === 'zh-CN' ? '中文改进点1的描述' : 'Improvement point 1 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点2的描述' : 'Improvement point 2 description'}",
      "${currentLang.code === 'zh-CN' ? '中文改进点3的描述' : 'Improvement point 3 description'}"
    ]
  }
]
\`\`\`

【Marketing Style Suggestions】
${currentLang.code === 'zh-CN' ? 
`- 版本1：直播带货风 - 热情推荐、紧迫感、互动性强
- 版本2：好物分享风 - 真实体验、生活场景、信任感
- 版本3：产品测评风 - 专业解析、功能展示、权威性
- 版本4：促销抢购风 - 限时优惠、稀缺感、行动号召` :
`- Version 1: Live sales style - enthusiastic recommendation, urgency, strong interaction
- Version 2: Good product sharing style - authentic experience, lifestyle scenes, trust
- Version 3: Product review style - professional analysis, feature showcase, authority
- Version 4: Promotion sales style - limited-time offers, scarcity, call to action`}

【Final Emphasis】
${currentLang.code === 'zh-CN' ? 
`所有内容必须使用中文！包括提示词内容、标题、改进点等所有文本。重点突出产品卖点和购买引导，激发用户购买欲望。` :
`All content must be in ${currentLang.name}! Including prompt content, titles, improvement points, and all text. Focus on highlighting product selling points and purchase guidance to stimulate user purchase desire.`}`
          }
        ],
        max_tokens: 4000
      };

      const optimizationResponse = await fetch(`${apiConfig.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiConfig.apiKey}`,
        },
        body: JSON.stringify(optimizationPrompt),
      });

      if (!optimizationResponse.ok) {
      console.warn(`⚠️ 提示词优化失败: ${optimizationResponse.status}`);
      showErrorToastMessage('提示词优化失败，请重试');
      return;
    }

      const optimizationResult = await optimizationResponse.json();
      console.log('✅ 提示词优化成功');
      
      // 解析返回的优化提示词
      const content = optimizationResult.choices[0].message.content;
      
      // 提取JSON部分
      const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
      if (!jsonMatch) {
        console.warn('⚠️ 无法从返回结果中提取优化数据，使用备用方案');
        const optimizedData = [{
          title: '优化结果',
          content: content.trim(),
          improvement_points: ['直接使用原始文本作为优化结果']
        }];
        setOptimizedPrompts(optimizedData);
        setShowOptimizationModal(true);
        return;
      }
      
      let optimizedData;
      try {
        optimizedData = JSON.parse(jsonMatch[1]);
        console.log('📝 解析出的优化提示词:', optimizedData);
      } catch (parseError) {
        console.warn('⚠️ JSON解析失败，尝试修复格式:', parseError);
        // 尝试修复常见的JSON格式问题
        let fixedJson = jsonMatch[1]
          .replace(/'/g, '"') // 将单引号替换为双引号
          .replace(/(\w+):/g, '"$1":'); // 确保属性名有引号
        
        try {
          optimizedData = JSON.parse(fixedJson);
          console.log('📝 修复后的JSON解析成功:', optimizedData);
        } catch (secondError) {
          console.warn('⚠️ JSON修复仍然失败，使用备用方案:', secondError);
          // 如果还是失败，就直接使用原始文本作为优化结果
          optimizedData = [{
            title: '优化结果',
            content: jsonMatch[1].trim(),
            improvement_points: ['直接使用原始文本作为优化结果']
          }];
        }
      }
      
      setOptimizedPrompts(optimizedData);
      setShowOptimizationModal(true);
      
    } catch (error: any) {
      console.error('提示词优化失败:', error);
      showErrorToastMessage('提示词优化失败: ' + error.message);
    } finally {
      setIsOptimizingPrompt(false);
    }
  };

  // 选择优化后的提示词
  const handleSelectOptimizedPrompt = (optimizedPrompt: any) => {
    setPrompt(optimizedPrompt.content);
    setShowOptimizationModal(false);
    showErrorToastMessage('优化后的提示词已填入视频描述框');
  };

  // 分页相关函数
  const getCurrentPageTasks = () => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return taskList.slice(startIndex, endIndex);
  };

  const getTotalPages = () => {
    return Math.ceil(taskList.length / itemsPerPage);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= getTotalPages()) {
      setCurrentPage(page);
    }
  };

  // 点击任务查看视频
  const handleTaskClick = (task: any) => {
    if (task.status === 'completed' && task.video_url) {
      setVideoUrl(task.video_url);
      setCurrentVideoRatio(task.aspectRatio || '16/9');
      // 优先使用完整提示词，回退到显示用的prompt字段
      const fullPrompt = task.prompt_content || task.prompt || '';
      setCurrentTaskPrompt(fullPrompt);
      
      // 检测浏览器翻译能力
      detectBrowserTranslationCapability();
      
      setShowVideoModal(true);
    }
  };

  // 关闭视频弹窗
  const closeVideoModal = () => {
    setShowVideoModal(false);
    setVideoUrl('');
    setCurrentTaskPrompt(''); // 清除提示词
    setCopySuccess(false); // 重置复制状态
    setCopyError('');
    setIsTranslating(false);
    setTranslationSuccess(false);
    setTranslationError('');
    setTranslationResult('');
  };

  // 检测浏览器翻译功能
  const detectBrowserTranslationCapability = () => {
    const ua = navigator.userAgent;
    
    let supported = false;
    
    // 检测Chrome/Edge - Chrome支持内置翻译功能
    if (ua.includes('Chrome') || ua.includes('Edg')) {
      supported = true;
    }
    // 检测Firefox的翻译API
    else if (ua.includes('Firefox')) {
      supported = true;
    }
    
    setTranslationSupported(supported);
    return supported;
  };

  // 直接调用浏览器翻译
  const translateWithBrowserAPI = async (text: string) => {
    setIsTranslating(true);
    setTranslationSuccess(false);
    setTranslationError('');
    
    try {
      // 检测中文内容比例
      const chineseRegex = /[\u4e00-\u9fa5]/g;
      const chineseMatches = text.match(chineseRegex);
      const chineseCharCount = chineseMatches ? chineseMatches.length : 0;
      const totalCharCount = text.replace(/\s/g, '').length;
      const chineseRatio = totalCharCount > 0 ? chineseCharCount / totalCharCount : 0;
      
      if (chineseRatio > 0.3) {
        setTranslationResult(text);
        setTranslationSuccess(true);
        setIsTranslating(false);
        return;
      }
      
      // 尝试使用Google翻译API
      try {
        const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh&dt=t&q=${encodeURIComponent(text)}`);
        const data = await response.json();
        
        if (data && data[0] && data[0][0]) {
          const translatedText = data[0][0][0];
          setTranslationResult(translatedText);
          setTranslationSuccess(true);
        } else {
          console.warn('⚠️ 翻译API返回数据格式错误');
          setTranslationResult(`[翻译功能] 原文：${text.substring(0, 200)}${text.length > 200 ? '...' : ''}\n\n请使用浏览器右键菜单选择"翻译成中文"或安装翻译扩展`);
          setTranslationSuccess(true);
        }
      } catch (apiError) {
        // 如果API失败，提供手动翻译指导
        setTranslationResult(`[翻译功能] 原文：${text.substring(0, 200)}${text.length > 200 ? '...' : ''}\n\n请使用浏览器右键菜单选择"翻译成中文"或安装翻译扩展`);
        setTranslationSuccess(true);
      }
      
    } catch (error) {
      setTranslationError('翻译暂时不可用，请手动右键选择翻译');
    } finally {
      setIsTranslating(false);
    }
  };

  // 翻译智能生成弹窗中的提示词
  const translatePromptInModal = async (prompt: any, index: number) => {
    // 构建完整的提示词文本
    const fullPromptText = `
标题: ${prompt.title}
时间线: ${Object.entries(prompt.timeline).map(([time, desc]) => `${time} - ${desc}`).join(', ')}
人物描述: ${prompt.character_subject}
动作描述: ${prompt.action_description}
背景环境: ${prompt.background_environment}
摄影语言: ${prompt.camera_language}
声音音乐: 对话 - ${prompt.dialogue_sound}, 音乐 - ${prompt.background_music}
氛围情绪: ${prompt.mood_atmosphere}
    `.trim();

    setTranslatingPrompts(prev => ({ ...prev, [index]: true }));
    
    try {
      // 检测中文内容比例
      const chineseRegex = /[\u4e00-\u9fa5]/g;
      const chineseMatches = fullPromptText.match(chineseRegex);
      const chineseCharCount = chineseMatches ? chineseMatches.length : 0;
      const totalCharCount = fullPromptText.replace(/\s/g, '').length;
      const chineseRatio = totalCharCount > 0 ? chineseCharCount / totalCharCount : 0;
      
      if (chineseRatio > 0.3) {
        setPromptTranslations(prev => ({ ...prev, [index]: fullPromptText }));
        return;
      }
      
      // 尝试使用Google翻译API
      try {
        const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh&dt=t&q=${encodeURIComponent(fullPromptText)}`);
        const data = await response.json();
        
        if (data && data[0] && data[0][0]) {
          const translatedText = data[0][0][0];
          setPromptTranslations(prev => ({ ...prev, [index]: translatedText }));
        }
      } catch (apiError) {
        setPromptTranslations(prev => ({ 
          ...prev, 
          [index]: `[翻译功能] 原文：${fullPromptText.substring(0, 200)}${fullPromptText.length > 200 ? '...' : ''}\n\n请使用浏览器右键菜单选择"翻译成中文"或安装翻译扩展`
        }));
      }
      
    } catch (error) {
      console.error('翻译失败:', error);
    } finally {
      setTranslatingPrompts(prev => ({ ...prev, [index]: false }));
    }
  };

  // 翻译优化弹窗中的提示词
  const translateOptimizedPrompt = async (optimized: any, index: number) => {
    const fullPromptText = `
标题: ${optimized.title}
优化后提示词: ${optimized.content}
优化说明: ${optimized.improvement_points ? optimized.improvement_points.join(', ') : ''}
    `.trim();

    setTranslatingOptimized(prev => ({ ...prev, [index]: true }));
    
    try {
      // 检测中文内容比例
      const chineseRegex = /[\u4e00-\u9fa5]/g;
      const chineseMatches = fullPromptText.match(chineseRegex);
      const chineseCharCount = chineseMatches ? chineseMatches.length : 0;
      const totalCharCount = fullPromptText.replace(/\s/g, '').length;
      const chineseRatio = totalCharCount > 0 ? chineseCharCount / totalCharCount : 0;
      
      if (chineseRatio > 0.3) {
        setOptimizedTranslations(prev => ({ ...prev, [index]: fullPromptText }));
        return;
      }
      
      // 尝试使用Google翻译API
      try {
        const response = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=zh&dt=t&q=${encodeURIComponent(fullPromptText)}`);
        const data = await response.json();
        
        if (data && data[0] && data[0][0]) {
          const translatedText = data[0][0][0];
          setOptimizedTranslations(prev => ({ ...prev, [index]: translatedText }));
        }
      } catch (apiError) {
        setOptimizedTranslations(prev => ({ 
          ...prev, 
          [index]: `[翻译功能] 原文：${fullPromptText.substring(0, 200)}${fullPromptText.length > 200 ? '...' : ''}\n\n请使用浏览器右键菜单选择"翻译成中文"或安装翻译扩展`
        }));
      }
      
    } catch (error) {
      console.error('翻译失败:', error);
    } finally {
      setTranslatingOptimized(prev => ({ ...prev, [index]: false }));
    }
  };
  
  
  // 复制提示词到剪贴板
  const copyPromptToClipboard = async () => {
    if (!currentTaskPrompt) return;
    
    // 重置状态
    setCopySuccess(false);
    setCopyError('');
    
    try {
      await navigator.clipboard.writeText(currentTaskPrompt);
      setCopySuccess(true);
      
      // 3秒后自动隐藏成功提示
      setTimeout(() => {
        setCopySuccess(false);
      }, 3000);
    } catch (err) {
      console.error('复制失败:', err);
      setCopyError('复制失败，请手动复制');
      
      // 3秒后自动隐藏错误提示
      setTimeout(() => {
        setCopyError('');
      }, 3000);
    }
  };

  // 获取状态显示文本
  const getStatusText = (status: string) => {
    switch (status) {
      case 'queued': return '排队中';
      case 'in_progress': return '处理中';
      case 'completed': return '已完成';
      case 'failed': return '失败';
      default: return status;
    }
  };

  // 获取状态颜色
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'queued': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  
  return (
    <Sora2ErrorBoundary>
      <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col">
      {/* 内容层 */}
      <div className="h-full flex flex-col">
        {/* 标题部分 - 与工作流页面一致 */}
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
                          // 清理本地存储
                          localStorage.removeItem('token');
                          localStorage.removeItem('user');
                          setIsLoggedIn(false);
                          setUserInfo(null);
                          setShowUserMenu(false);
                          // 跳转到登录页面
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
          
          <div className="flex flex-col items-center justify-center mb-12">
            <p className="text-4xl lg:text-6xl text-white font-extrabold text-center drop-shadow-2xl mt-8">Sora2视频空间</p>
          </div>
          
          {/* 分隔线 - 与登录页完全一致 */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-200 to-transparent h-6 lg:h-8 opacity-50 blur-sm"></div>
            <div className="border-b-2 border-gray-300 relative z-10"></div>
          </div>
        </div>
        
        {/* 主要内容部分 - 占满剩余空间，减少留白 */}
        <div className="flex-1 h-[calc(100vh-200px)] px-2 py-2 overflow-hidden">
          <div className="w-full h-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full">
              {/* 左侧：表单区域 - 更大 */}
              <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 h-full flex flex-col overflow-hidden">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex-shrink-0">创建视频任务</h2>
                
                {/* 参考图片上传 */}
                <div className="mb-4 flex-shrink-0">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    参考图片（可选）
                  </label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setReferenceImage(e.target.files?.[0] || null)}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="flex items-center justify-center w-full px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer bg-white hover:bg-gray-50 hover:border-cyan-300 transition-all duration-200 group"
                    >
                      <svg className="w-5 h-5 text-gray-400 group-hover:text-cyan-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span className="text-sm text-gray-600 group-hover:text-cyan-600">
                        {referenceImage ? '重新选择图片' : '点击上传图片'}
                      </span>
                    </label>
                  </div>
                  {referenceImage && (
                    <div className="mt-2 flex items-center justify-between bg-gray-50 rounded-lg p-2">
                      <p className="text-sm text-gray-600 flex-1 truncate">
                        已选择: {referenceImage.name}
                      </p>
                      <button
                        onClick={() => setReferenceImage(null)}
                        className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors duration-200"
                        title="清空图片"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                {/* 提示词输入 */}
                <div className="mb-4 flex-1 flex flex-col min-h-0">
                  <div className="flex justify-between items-center mb-2 flex-shrink-0">
                    <label className="block text-sm font-medium text-gray-700">
                      视频描述 
                    </label>
                    <div className="space-y-2">
                      {/* 按钮组 */}
                      <div className="flex items-center space-x-2">
                        {/* 语言选择器 - 与智能生成按钮在同一行 */}
                        <div className="flex items-center space-x-2 min-w-fit">
                          <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                            语言：
                          </span>
                          <div className="relative">
                            <select
                              value={selectedLanguage}
                              onChange={(e) => setSelectedLanguage(e.target.value)}
                              className="pl-2 pr-6 py-1.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 bg-white transition-all duration-200 appearance-none cursor-pointer hover:border-gray-300 shadow-sm text-xs"
                            >
                              {languageList.map((lang) => (
                                <option key={lang.code} value={lang.code}>
                                  {lang.flag} {lang.chineseName}
                                </option>
                              ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-1 pointer-events-none">
                              <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={handleImageToPrompts}
                          disabled={!referenceImage || isAnalyzingImage}
                          className={`flex-1 text-sm font-medium px-3 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 ${
                            referenceImage && !isAnalyzingImage
                              ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 shadow-lg hover:shadow-xl transform hover:scale-105'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          }`}
                          title={referenceImage ? '基于上传的图片生成专业Sora2提示词' : '请先上传图片'}
                        >
                          {isAnalyzingImage ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              <span>AI分析中...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                              <span>🎨 智能生成</span>
                            </>
                          )}
                        </button>
                        <button
                        onClick={handleOptimizePrompt}
                        disabled={!prompt.trim() || isOptimizingPrompt}
                        className={`flex-1 text-sm font-medium px-3 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center space-x-2 ${
                          prompt.trim() && !isOptimizingPrompt
                            ? 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 shadow-lg hover:shadow-xl transform hover:scale-105'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                        title={prompt.trim() ? '优化当前提示词，让AI帮您改进' : '请先输入提示词'}
                      >
                        {isOptimizingPrompt ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>AI优化中...</span>
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span>✨ 智能优化</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => router.push('/sora2/prompt-guide')}
                        className="text-xs bg-cyan-100 text-cyan-700 px-3 py-1.5 rounded-full hover:bg-cyan-200 transition-colors duration-200 flex items-center space-x-1"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>指南</span>
                      </button>
                    </div>
                  </div>
                  </div>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none flex-1 min-h-0"
                    placeholder="描述你想要生成的视频内容..."
                  />
                </div>

                {/* 参数选择 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 flex-shrink-0">
                  {/* 模型选择 */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      模型选择
                    </label>
                    <div className="relative">
                      <select
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="w-full px-4 py-3 pr-10 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 bg-white transition-all duration-200 appearance-none cursor-pointer hover:border-gray-300 shadow-sm"
                      >
                        <option value="sora-2">Sora 2 (720P)</option>
                        <option value="sora-2-pro">Sora 2 Pro (1080P)</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {model === 'sora-2' ? '标准质量，支持4秒' : '高质量，支持4-25秒'}
                    </div>
                  </div>

                  {/* 分辨率选择 */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      分辨率
                    </label>
                    <div className="relative">
                      <select
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                        className="w-full px-4 py-3 pr-10 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 bg-white transition-all duration-200 appearance-none cursor-pointer hover:border-gray-300 shadow-sm"
                      >
                        <option value="1280x720">720P 横屏 (16:9)</option>
                        <option value="720x1280">720P 竖屏 (9:16)</option>
                        {model === 'sora-2-pro' && (
                          <>
                            <option value="1792x1024">1080P 横屏 (16:9)</option>
                            <option value="1024x1792">1080P 竖屏 (9:16)</option>
                          </>
                        )}
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {size.includes('720') ? '适合社交媒体' : '高清画质'}
                    </div>
                  </div>

                  {/* 时长选择 */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      视频时长
                    </label>
                    <div className="relative">
                      <select
                        value={seconds}
                        onChange={(e) => setSeconds(e.target.value)}
                        className="w-full px-4 py-3 pr-10 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 bg-white transition-all duration-200 appearance-none cursor-pointer hover:border-gray-300 shadow-sm"
                      >
                        <option value="10">10秒</option>
                        <option value="15">15秒</option>
                        <option value="25">25秒</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-gray-500">
                      {seconds === '10' ? '短视频，快速生成' : seconds === '20' ? '中等长度，内容丰富' : '长视频，完整叙事'}
                    </div>
                  </div>

                  {/* 水印选项 */}
                  <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4 border-2 border-gray-200 hover:border-cyan-200 transition-colors duration-200">
                    <div className="flex items-center">
                      <div className="relative">
                        <input
                          type="checkbox"
                          id="watermark"
                          checked={watermark}
                          onChange={(e) => setWatermark(e.target.checked)}
                          className="sr-only"
                        />
                        <div
                          onClick={() => setWatermark(!watermark)}
                          className={`w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 ${
                            watermark ? 'bg-cyan-500' : 'bg-gray-300'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
                              watermark ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                          />
                        </div>
                      </div>
                      <label htmlFor="watermark" className="ml-3 block text-sm font-medium text-gray-700 cursor-pointer">
                        添加水印
                      </label>
                    </div>
                    <div className="text-xs text-gray-500">
                      {watermark ? '已启用' : '已禁用'}
                    </div>
                  </div>
                </div>

                {/* 生成按钮 */}
                <button
                  onClick={handleGenerateVideo}
                  disabled={isGenerating || !prompt.trim() || activeTaskCount >= MAX_CONCURRENT_TASKS}
                  className="w-full bg-gradient-to-r from-cyan-500 via-cyan-600 to-cyan-700 text-white py-4 px-6 rounded-xl font-semibold hover:from-cyan-600 hover:via-cyan-700 hover:to-cyan-800 hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-lg flex-shrink-0 relative overflow-hidden group"
                >
                  {isGenerating ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      提交中...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      生成视频 {activeTaskCount > 0 && `(${activeTaskCount}/${MAX_CONCURRENT_TASKS})`}
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 transform translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </button>
                
                {/* 任务状态指示器 */}
                {activeTaskCount > 0 && (
                  <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                    <span>当前任务队列: {activeTaskCount}/{MAX_CONCURRENT_TASKS}</span>
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: MAX_CONCURRENT_TASKS }).map((_, index) => (
                        <div
                          key={index}
                          className={`w-2 h-2 rounded-full ${
                            index < activeTaskCount ? 'bg-green-500' : 'bg-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 右侧：任务列表区域 - 更大 */}
              <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-6 h-full flex flex-col overflow-hidden">
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                  <div className="flex items-center space-x-4">
                    <h2 className="text-xl font-bold text-gray-900">任务列表</h2>
                    {taskList.length > 0 && (
                      <span className="text-sm text-gray-500">
                        {taskList.length}个任务
                        {getTotalPages() > 1 && (
                          <span className="ml-2">
                            第{currentPage}/{getTotalPages()}页
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">队列: {activeTaskCount}/{MAX_CONCURRENT_TASKS}</span>
                    {activeTaskCount >= MAX_CONCURRENT_TASKS && (
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                        队列已满
                      </span>
                    )}
                  </div>
                </div>
                
                {taskList.length > 0 ? (
                  <>
                    <div className="flex-1 overflow-y-auto space-y-3">
                      {getCurrentPageTasks().map((task) => (
                      <div 
                        key={task.id}
                        onClick={() => handleTaskClick(task)}
                        className={`p-4 border rounded-xl cursor-pointer transition-all hover:shadow-lg bg-white ${
                          task.status === 'completed' && task.video_url 
                            ? 'hover:border-cyan-400 hover:bg-cyan-50' 
                            : 'cursor-not-allowed'
                        }`}
                      >
                        {/* 所有内容在一行展示 */}
                        <div className="flex items-center justify-between w-full">
                          {/* 左侧：视频播放框（仅成功完成的任务显示） */}
                          {task.status === 'completed' && task.video_url ? (
                            <div className="flex-shrink-0 mr-4">
                              <div className="relative w-24 h-16 bg-gray-100 rounded-lg overflow-hidden cursor-pointer group">
                                {/* 视频缩略图 */}
                                <video
                                  className="w-full h-full object-cover"
                                  src={task.video_url}
                                  onMouseEnter={(e) => {
                                    const video = e.target as HTMLVideoElement;
                                    video.currentTime = 1; // 显示第1秒作为预览
                                  }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleTaskClick(task); // 播放视频
                                  }}
                                  muted
                                  preload="metadata"
                                />
                                
                                {/* 播放按钮覆盖层 */}
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                                  <div className="w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                    <i className="ri-play-fill text-cyan-600 text-sm ml-0.5"></i>
                                  </div>
                                </div>
                                
                                {/* 视频时长显示 */}
                                <div className="absolute bottom-1 right-1 bg-black bg-opacity-60 text-white text-xs px-1 rounded">
                                  {task.seconds}s
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* 非成功任务占位空间，保持布局一致 */
                            <div className="w-24 h-16 mr-4 flex-shrink-0 flex items-center justify-center">
                              {task.status === 'processing' && (
                                <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                              )}
                              {task.status === 'failed' && (
                                <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                  <i className="ri-close-line text-red-500"></i>
                                </div>
                              )}
                              {task.status === 'pending' && (
                                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                  <i className="ri-time-line text-gray-400"></i>
                                </div>
                              )}
                            </div>
                          )}
                          
                          {/* 左侧：任务信息 */}
                          <div className="flex-1 min-w-0 mr-4">
                            <div className="flex items-center mb-1">
                              <p 
                                className="text-xs font-mono text-green-600 bg-green-50 px-2 py-1 rounded cursor-pointer hover:bg-green-100 transition-colors duration-200"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigator.clipboard.writeText(task.id);
                                  // 显示复制成功的提示
                                  const toast = document.createElement('div');
                                  toast.className = 'fixed top-2 right-2 bg-green-600 text-white px-3 py-1 rounded text-xs z-50';
                                  toast.textContent = 'ID已复制!';
                                  document.body.appendChild(toast);
                                  setTimeout(() => document.body.removeChild(toast), 2000);
                                }}
                                title="点击复制"
                              >
                                ID: {task.id}
                              </p>
                            </div>
                            <p className="text-sm text-gray-900 font-medium truncate">{task.prompt}</p>
                            {/* 参数信息 */}
                            <div className="flex items-center flex-wrap gap-2 text-xs text-gray-500 mt-1">
                              <span className="px-2 py-0.5 bg-gray-100 rounded">{task.model}</span>
                              <span className="px-2 py-0.5 bg-gray-100 rounded">{task.size}</span>
                              <span className="px-2 py-0.5 bg-gray-100 rounded">{task.seconds}s</span>
                              <span className={`px-2 py-0.5 rounded ${getStatusColor(task.status)}`}>
                                {getStatusText(task.status)}
                              </span>
                              {task.status === 'failed' && (task.error_message || task.error) && (
                                <div className="flex items-center group relative flex-wrap">
                                  <i className="ri-error-warning-line text-red-500 text-xs flex-shrink-0"></i>
                                  <span className="text-xs text-red-600 ml-1 break-all">
                                    {task.error_message || task.error}
                                  </span>
                                </div>
                              )}

                            </div>
                          </div>
                          
                          {/* 中间：圆形进度指示器和状态信息 */}
                          <div className="flex items-center mr-4">
                            <div className="relative w-10 h-10">
                              {/* 背景圆环 */}
                              <svg className="w-10 h-10 transform -rotate-90">
                                <circle 
                                  cx="20" 
                                  cy="20" 
                                  r="18" 
                                  stroke="currentColor" 
                                  strokeWidth="3" 
                                  fill="none"
                                  className="text-gray-200"
                                />
                                {/* 进度圆环 */}
                                <circle 
                                  cx="20" 
                                  cy="20" 
                                  r="18" 
                                  stroke="currentColor" 
                                  strokeWidth="3" 
                                  fill="none"
                                  strokeDasharray={`${2 * Math.PI * 18}`}
                                  strokeDashoffset={`${2 * Math.PI * 18 * (1 - task.progress / 100)}`}
                                  className={`transition-all duration-500 ${
                                    task.status === 'completed' ? 'text-green-500' : 
                                    task.status === 'failed' ? 'text-red-500' : 
                                    'text-cyan-500'
                                  }`}
                                />
                              </svg>
                              {/* 进度百分比或状态图标 */}
                              <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-xs font-bold text-gray-700">
                                  {task.status === 'completed' ? '✓' : 
                                   task.status === 'failed' ? '✗' : 
                                   `${task.progress}%`}
                                </span>
                              </div>
                            </div>
                            <div className="ml-2">
                              <p className="text-xs text-gray-600">
                                {task.status === 'queued' && '排队中'}
                                {task.status === 'processing' && '生成中'}
                                {task.status === 'completed' && '已完成'}
                                {task.status === 'failed' && '生成失败'}
                              </p>
                              {task.status === 'completed' && task.video_url && (
                                <p className="text-xs text-cyan-600">点击播放</p>
                              )}
                              {task.status === 'completed' && !task.video_url && (
                                <p className="text-xs text-gray-500">正在处理</p>
                              )}
                            </div>
                          </div>
                          
                          {/* 右侧：状态图标 */}
                          <div className="flex items-center">
                            {task.status === 'completed' && task.video_url ? (
                              <div className="w-8 h-8 bg-cyan-100 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-cyan-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3 2z" />
                                </svg>
                              </div>
                            ) : task.status === 'processing' ? (
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <div className="animate-spin">
                                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                                    <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75" />
                                  </svg>
                                </div>
                              </div>
                            ) : task.status === 'failed' ? (
                              <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                              </div>
                            ) : (
                              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 102 0V6a1 1 0 011-1zm4 0a1 1 0 10-2 0v4a1 1 0 102 0V6a1 1 0 011-1z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* 分页组件 */}
                  {getTotalPages() > 1 && (
                    <div className="flex justify-center items-center space-x-2 py-4 border-t">
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors ${
                          currentPage === 1 
                            ? 'bg-gray-100 text-gray-300 cursor-not-allowed' 
                            : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-cyan-600'
                        }`}
                      >
                        <i className="ri-arrow-left-s-line"></i>
                      </button>
                      
                      {/* 页码按钮 */}
                      {Array.from({ length: getTotalPages() }, (_, i) => i + 1).map((page) => {
                        // 如果页数过多，只显示当前页附近的页码
                        if (getTotalPages() > 7) {
                          if (
                            page === 1 || 
                            page === getTotalPages() || 
                            (page >= currentPage - 2 && page <= currentPage + 2)
                          ) {
                            return (
                              <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors ${
                                  page === currentPage
                                    ? 'bg-cyan-600 text-white'
                                    : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-cyan-600'
                                }`}
                              >
                                {page}
                              </button>
                            );
                          } else if (
                            page === currentPage - 3 || 
                            page === currentPage + 3
                          ) {
                            return (
                              <span key={page} className="text-gray-400 px-1">...</span>
                            );
                          } else {
                            return null;
                          }
                        } else {
                          return (
                            <button
                              key={page}
                              onClick={() => handlePageChange(page)}
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors ${
                                page === currentPage
                                  ? 'bg-cyan-600 text-white'
                                  : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-cyan-600'
                              }`}
                            >
                              {page}
                            </button>
                          );
                        }
                      })}
                      
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === getTotalPages()}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors ${
                          currentPage === getTotalPages() 
                            ? 'bg-gray-100 text-gray-300 cursor-not-allowed' 
                            : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50 hover:text-cyan-600'
                        }`}
                      >
                        <i className="ri-arrow-right-s-line"></i>
                      </button>
                    </div>
                  )}
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-gray-500">暂无任务</p>
                      <p className="text-sm text-gray-400 mt-2">创建视频任务后将显示在这里</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 错误提示Toast */}
      {showErrorToast && (
        <div className="fixed top-4 right-4 z-50 animate-pulse">
          <div className="bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      {/* 视频和提示词展示弹窗 */}
      {showVideoModal && videoUrl && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-2">
          <div 
            className="bg-white rounded-2xl shadow-2xl overflow-hidden w-full mx-auto"
            style={{ 
              maxWidth: currentVideoRatio === '9/16' ? '90vw' : '95vw',
              maxHeight: currentVideoRatio === '9/16' ? '95vh' : '90vh',
              width: currentVideoRatio === '9/16' ? 'auto' : 'auto'
            }}
          >
            {/* 标题栏 */}
            <div className="bg-gradient-to-r from-cyan-500 to-cyan-600 px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-white flex items-center">
                <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                视频生成完成
              </h3>
              <button
                onClick={closeVideoModal}
                className="text-white hover:text-gray-200 p-2 rounded-lg hover:bg-white/20 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* 主内容区域 - 左右分栏 */}
            <div 
              className="flex flex-col lg:flex-row"
              style={{ 
                minHeight: currentVideoRatio === '9/16' ? '90vh' : '70vh',
                maxHeight: currentVideoRatio === '9/16' ? '92vh' : '80vh'
              }}
            >
              {/* 左侧：提示词区域 */}
              <div className="lg:w-5/12 border-b lg:border-b-0 lg:border-r border-gray-200">
                <div className="h-full flex flex-col">
                  {/* 提示词标题栏 */}
                  <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 flex flex-col space-y-2 flex-shrink-0">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-gray-700 flex items-center text-sm">
                        <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        提示词内容
                      </h4>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={copyPromptToClipboard}
                          className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:from-purple-600 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105 border-2 border-purple-400"
                          title="复制提示词到剪贴板"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          <span>一键复制</span>
                        </button>
                      </div>
                    </div>
                    
                    {/* 状态提示区域 */}
                    <div className="space-y-2">
                      {/* 翻译状态提示 */}
                      {isTranslating && (
                        <div className="bg-blue-50 px-3 py-2 rounded-lg border border-blue-200 flex items-center space-x-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                          <span className="text-sm text-blue-700 font-medium">正在调用浏览器翻译API...</span>
                        </div>
                      )}
                      
                      {translationSuccess && (
                        <div className="bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                          <h5 className="text-sm font-semibold text-green-800 mb-2 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            翻译完成！
                          </h5>
                          <div className="bg-white rounded p-3 border border-green-300">
                            <p className="text-xs text-gray-500 mb-1">中文翻译：</p>
                            <p className="text-sm text-green-800 font-mono whitespace-pre-wrap">
                              {translationResult}
                            </p>
                          </div>
                        </div>
                      )}
                      
                      {translationError && (
                        <div className="bg-red-50 px-3 py-2 rounded-lg border border-red-200 flex items-center space-x-2">
                          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-sm text-red-700 font-medium">{translationError}</span>
                        </div>
                      )}
                      
                      {/* 复制状态提示 */}
                      {copySuccess && (
                        <div className="bg-green-50 px-3 py-2 rounded-lg border border-green-200 flex items-center space-x-2">
                          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-sm text-green-700 font-medium">提示词已成功复制到剪贴板！</span>
                        </div>
                      )}
                      
                      {copyError && (
                        <div className="bg-red-50 px-3 py-2 rounded-lg border border-red-200 flex items-center space-x-2">
                          <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-sm text-red-700 font-medium">{copyError}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* 提示词内容区域 */}
                  <div className="flex-1 p-3 overflow-auto">
                    {currentTaskPrompt ? (
                      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono leading-relaxed">
                          {currentTaskPrompt}
                        </pre>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 py-8">
                        <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p>暂无提示词内容</p>
                      </div>
                    )}
                  </div>
                
                </div>
              </div>
              
              {/* 右侧：视频播放区域 */}
              <div className="lg:w-7/12">
                <div className="h-full flex flex-col">
                  {/* 视频标题栏 */}
                  <div className="bg-gray-50 px-3 py-2 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
                    <h4 className="font-semibold text-gray-700 flex items-center text-sm">
                      <svg className="w-4 h-4 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      生成视频
                      <span className="ml-2 text-xs text-gray-500">
                        ({currentVideoRatio === '9/16' ? '竖屏 9:16' : '横屏 16:9'})
                      </span>
                    </h4>
                    
                    {/* 标题栏中的下载按钮 */}
                    <button
                      onClick={() => {
                        // 下载视频
                        const link = document.createElement('a');
                        link.href = videoUrl;
                        link.download = `sora2-video-${Date.now()}.mp4`;
                        link.click();
                      }}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105 border-2 border-green-400"
                      title="下载视频"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>下载视频</span>
                    </button>
                  </div>
                  
                  {/* 视频播放区域 */}
                  <div className="flex-auto bg-gray-100 p-1" style={{ minHeight: '300px', maxHeight: 'calc(100% - 10px)' }}>
                    <div 
                      className="relative flex items-center justify-center group w-full h-full m-0"
                      style={{ 
                        // 完全填满父容器，不留多余空白
                        width: '100%',
                        height: '100%',
                        margin: 0,
                        padding: 0
                      }}
                    >
                      <video
                        key={videoUrl}
                        controls
                        autoPlay
                        className="rounded-lg shadow-2xl"
                        style={{
                          // 根据视频比例智能计算尺寸，最大化利用容器空间
                          width: currentVideoRatio === '9/16' ? '100%' : '100%',
                          height: currentVideoRatio === '9/16' ? '100%' : '100%',
                          maxWidth: '100%',
                          maxHeight: '100%',
                          objectFit: 'contain',
                          display: 'block'
                        }}
                      >
                        <source src={videoUrl} type="video/mp4" />
                        您的浏览器不支持视频播放。
                      </video>
                      
                      {/* 悬浮下载按钮 */}
                      <button
                        onClick={() => {
                          // 下载视频
                          const link = document.createElement('a');
                          link.href = videoUrl;
                          link.download = `sora2-video-${Date.now()}.mp4`;
                          link.click();
                        }}
                        className="absolute top-4 right-4 bg-green-500/90 backdrop-blur-sm text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-green-600 shadow-lg"
                        title="下载视频"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 提示词选择弹窗 */}
      {showPromptsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
            {/* 弹窗头部 */}
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  AI生成的提示词
                </h2>
                <p className="text-purple-100 text-sm mt-1">请选择一个最适合您需求的提示词</p>
              </div>
              <button
                onClick={() => {
                  setShowPromptsModal(false);
                  setPromptTranslations({});
                  setTranslatingPrompts({});
                }}
                className="text-white/80 hover:text-white transition-colors duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 提示词列表 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4">
                {generatedPrompts.map((prompt, index) => (
                  <div
                    key={index}
                    className="border-2 border-gray-200 rounded-xl p-4 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 cursor-pointer"
                    onClick={() => handleSelectPrompt(prompt)}
                  >
                    {/* 标题区域 */}
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-gray-900 flex-1 pr-4">
                        {prompt.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            translatePromptInModal(prompt, index);
                          }}
                          disabled={translatingPrompts[index] || !!promptTranslations[index]}
                          className={`text-xs px-3 py-1.5 rounded-full transition-colors duration-200 flex items-center space-x-1 ${
                            translatingPrompts[index]
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : promptTranslations[index]
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                          }`}
                          title={promptTranslations[index] ? '翻译完成' : '翻译提示词'}
                        >
                          {translatingPrompts[index] ? (
                            <>
                              <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"></div>
                              <span>翻译中</span>
                            </>
                          ) : promptTranslations[index] ? (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>已翻译</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                              </svg>
                              <span>翻译</span>
                            </>
                          )}
                        </button>
                        <span className="bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full">
                          提示词 {index + 1}
                        </span>
                      </div>
                    </div>

                    {/* 翻译结果 */}
                    {promptTranslations[index] && (
                      <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-start mb-2">
                          <svg className="w-4 h-4 text-green-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                          </svg>
                          <div>
                            <h5 className="text-sm font-medium text-green-800 mb-1">翻译结果</h5>
                            <pre className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed">{promptTranslations[index]}</pre>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 内容区域 - 左右布局 */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* 左侧：时间线 */}
                      <div className="lg:col-span-1">
                        <div>
                          <h4 className="font-medium text-gray-800 mb-3">时间线</h4>
                          <ul className="space-y-2">
                            {Object.entries(prompt.timeline).map(([time, desc]) => (
                              <li key={time} className="border-l-2 border-purple-300 pl-4">
                                <span className="text-sm font-medium text-gray-800">{time}</span>
                                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{desc}</p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* 右侧：其他信息 */}
                      <div className="lg:col-span-2 space-y-3">
                        {/* 人物描述和动作 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <h4 className="font-medium text-gray-800">人物描述</h4>
                            <p className="text-sm text-gray-700 line-clamp-3">{prompt.character_subject}</p>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-800">动作描述</h4>
                            <p className="text-sm text-gray-700 line-clamp-3">{prompt.action_description}</p>
                          </div>
                        </div>

                        {/* 背景环境和摄影语言 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <h4 className="font-medium text-gray-800">背景环境</h4>
                            <p className="text-sm text-gray-700 line-clamp-3">{prompt.background_environment}</p>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-800">摄影语言</h4>
                            <p className="text-sm text-gray-700 line-clamp-3">{prompt.camera_language}</p>
                          </div>
                        </div>

                        {/* 声音、音乐和氛围 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <h4 className="font-medium text-gray-800">声音音乐</h4>
                            <div className="space-y-1">
                              <p className="text-sm text-gray-700">
                                <strong>对话:</strong> <span className="line-clamp-1">{prompt.dialogue_sound}</span>
                              </p>
                              <p className="text-sm text-gray-700">
                                <strong>音乐:</strong> <span className="line-clamp-1">{prompt.background_music}</span>
                              </p>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-800">氛围情绪</h4>
                            <p className="text-sm text-gray-700 line-clamp-3">{prompt.mood_atmosphere}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 底部操作提示 */}
                    <div className="text-center pt-2 border-t">
                      <p className="text-xs text-gray-500">点击此提示词将自动填入视频描述框</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="bg-gray-50 px-6 py-4 border-t">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  <p>💡 点击任意提示词将自动填入视频描述框</p>
                </div>
                <button
                  onClick={() => setShowPromptsModal(false)}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 提示词优化结果弹窗 */}
      {showOptimizationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
            {/* 弹窗头部 */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-4 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold flex items-center">
                  <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  优化后的提示词
                </h2>
                <p className="text-green-100 text-sm mt-1">选择一个优化版本替换当前提示词</p>
              </div>
              <button
                onClick={() => {
                  setShowOptimizationModal(false);
                  setOptimizedTranslations({});
                  setTranslatingOptimized({});
                }}
                className="text-white/80 hover:text-white transition-colors duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 优化提示词列表 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4">
                {optimizedPrompts.map((optimized, index) => (
                  <div
                    key={index}
                    className="border-2 border-gray-200 rounded-xl p-4 hover:border-green-300 hover:bg-green-50 transition-all duration-200 cursor-pointer"
                    onClick={() => handleSelectOptimizedPrompt(optimized)}
                  >
                    {/* 标题区域 */}
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="font-semibold text-gray-900 flex-1 pr-4">
                        {optimized.title}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            translateOptimizedPrompt(optimized, index);
                          }}
                          disabled={translatingOptimized[index] || !!optimizedTranslations[index]}
                          className={`text-xs px-3 py-1.5 rounded-full transition-colors duration-200 flex items-center space-x-1 ${
                            translatingOptimized[index]
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : optimizedTranslations[index]
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                          }`}
                          title={optimizedTranslations[index] ? '翻译完成' : '翻译提示词'}
                        >
                          {translatingOptimized[index] ? (
                            <>
                              <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"></div>
                              <span>翻译中</span>
                            </>
                          ) : optimizedTranslations[index] ? (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>已翻译</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                              </svg>
                              <span>翻译</span>
                            </>
                          )}
                        </button>
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                          优化版本 {index + 1}
                        </span>
                      </div>
                    </div>

                    {/* 翻译结果 */}
                    {optimizedTranslations[index] && (
                      <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <div className="flex items-start mb-2">
                          <svg className="w-4 h-4 text-green-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                          </svg>
                          <div>
                            <h5 className="text-sm font-medium text-green-800 mb-1">翻译结果</h5>
                            <pre className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed">{optimizedTranslations[index]}</pre>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 原提示词对比 */}
                    <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <svg className="w-4 h-4 text-yellow-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-medium text-yellow-800">原始提示词</span>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-2">{prompt}</p>
                    </div>

                    {/* 优化后内容预览 */}
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center mb-2">
                        <svg className="w-4 h-4 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-medium text-green-800">优化后提示词</span>
                      </div>
                      <p className="text-sm text-gray-700 line-clamp-4 whitespace-pre-wrap">{optimized.content}</p>
                    </div>

                    {/* 改进点说明 */}
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center">
                        <svg className="w-4 h-4 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        改进亮点
                      </h4>
                      <ul className="space-y-1">
                        {optimized.improvement_points.map((point, pointIndex) => (
                          <li key={pointIndex} className="flex items-start text-sm text-gray-600">
                            <svg className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* 底部操作提示 */}
                    <div className="text-center pt-2 border-t">
                      <p className="text-xs text-gray-500">点击此优化版本将替换原提示词</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="bg-gray-50 px-6 py-4 border-t">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  <p>✨ AI已智能优化您的提示词，选择最佳版本替换</p>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowOptimizationModal(false)}
                    className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                  >
                    取消
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    </Sora2ErrorBoundary>
  );
}