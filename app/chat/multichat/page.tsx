'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useServiceConfig } from '../../../utils/configContext';
import { getEffectiveApiConfigSync } from '../../../utils/localConfig';
import ReactMarkdown from 'react-markdown';

interface UserInfo {
  id: string;
  username: string;
  email: string;
  role?: string;
  avatar?: string;
  [key: string]: any;
}

interface Model {
  id: string;
  name: string;
  provider: string;
  icon?: string;
  iconPath?: string; // 图标图片路径
  description?: string;
}

interface ConversationMode {
  id: string;
  name: string;
  count: number;
  gridCols: string;
}

export default function MultiModelChatPage() {
  const router = useRouter();
  
  // 用户认证状态管理
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // 获取AI聚合平台配置
  const aiAggregationConfig = useServiceConfig('ai_aggregation');
   
  // 热门AI模型列表 - 基于API文档整理的对话模型（确保ID完全匹配），使用真实图标
  const availableModels: Model[] = [
    // OpenAI 系列 - 使用文档中的确切ID
    { 
      id: 'gpt-5.1-chat-latest', 
      name: 'GPT-5.1 Chat', 
      provider: 'OpenAI',
      icon: '🚀',
      iconPath: '/chatgpt.jpg',
      description: '最新的GPT-5.1对话模型'
    },
    { 
      id: 'chatgpt-4o-latest', 
      name: 'GPT-4O Latest', 
      provider: 'OpenAI',
      icon: '🔥',
      iconPath: '/chatgpt.jpg',
      description: 'GPT-4O最新版本'
    },
    { 
      id: 'gpt-4o-mini', 
      name: 'GPT-4O Mini', 
      provider: 'OpenAI',
      icon: '⚡',
      iconPath: '/chatgpt.jpg',
      description: '快速轻量模型'
    },
    { 
      id: 'gpt-4', 
      name: 'GPT-4', 
      provider: 'OpenAI',
      icon: '🧠',
      iconPath: '/chatgpt.jpg',
      description: '经典GPT-4模型'
    },
    
    // Claude 系列 - 使用文档中的确切ID
    { 
      id: 'claude-3-7-sonnet-20250219', 
      name: 'Claude 3.7 Sonnet', 
      provider: 'Anthropic',
      icon: '🧠',
      iconPath: '/claude.png',
      description: 'Claude最新推理模型'
    },
    { 
      id: 'claude-3-5-sonnet-latest', 
      name: 'Claude 3.5 Sonnet', 
      provider: 'Anthropic',
      icon: '💭',
      iconPath: '/claude.png',
      description: '平衡的智能助手'
    },
    { 
      id: 'claude-3-5-haiku-latest', 
      name: 'Claude 3.5 Haiku', 
      provider: 'Anthropic',
      icon: '🌸',
      iconPath: '/claude.png',
      description: '快速响应模型'
    },
    { 
      id: 'claude-3-opus-latest', 
      name: 'Claude 3 Opus', 
      provider: 'Anthropic',
      icon: '👑',
      iconPath: '/claude.png',
      description: 'Claude高性能模型'
    },
    
    // DeepSeek 系列 - 使用文档中的确切ID
    { 
      id: 'deepseek-v3-1-250821', 
      name: 'DeepSeek V3.1', 
      provider: 'DeepSeek',
      icon: '🔍',
      iconPath: '/deepseek.jpeg',
      description: 'DeepSeek最新版本'
    },
    { 
      id: 'deepseek-r1', 
      name: 'DeepSeek R1', 
      provider: 'DeepSeek',
      icon: '⚡',
      iconPath: '/deepseek.jpeg',
      description: '推理强化模型'
    },
    { 
      id: 'deepseek-chat', 
      name: 'DeepSeek Chat', 
      provider: 'DeepSeek',
      icon: '💬',
      iconPath: '/deepseek.jpeg',
      description: 'DeepSeek对话模型'
    },
    
    // Gemini 系列 - 使用文档中的确切ID
    { 
      id: 'gemini-3-pro-preview', 
      name: 'Gemini 3 Pro', 
      provider: 'Google',
      icon: '🔥',
      iconPath: '/gemini.jpeg',
      description: 'Google最新3.0版本'
    },
    { 
      id: 'gemini-2.5-flash', 
      name: 'Gemini 2.5 Flash', 
      provider: 'Google',
      icon: '💎',
      iconPath: '/gemini.jpeg',
      description: 'Google最新快速模型'
    },
    { 
      id: 'gemini-2.5-pro', 
      name: 'Gemini 2.5 Pro', 
      provider: 'Google',
      icon: '🌟',
      iconPath: '/gemini.jpeg',
      description: 'Google高性能模型'
    },
    
    // Grok 系列 - 使用文档中的确切ID
    { 
      id: 'grok-4', 
      name: 'Grok 4', 
      provider: 'xAI',
      icon: '🤖',
      iconPath: '/grok.jpeg',
      description: 'xAI最新Grok 4.0'
    },
    { 
      id: 'grok-3', 
      name: 'Grok 3', 
      provider: 'xAI',
      icon: '🚀',
      iconPath: '/grok.jpeg',
      description: 'xAI高性能推理模型'
    }
  ];

  // 对话模式选项
  const conversationModes: ConversationMode[] = [
    { id: '1', name: '1个模型', count: 1, gridCols: 'grid-cols-1' },
    { id: '2', name: '2个模型', count: 2, gridCols: 'grid-cols-1 lg:grid-cols-2' },
    { id: '3', name: '3个模型', count: 3, gridCols: 'grid-cols-1 lg:grid-cols-3' },
    { id: '4', name: '4个模型', count: 4, gridCols: 'grid-cols-1 lg:grid-cols-2 xl:grid-cols-4' }
  ];

  // 状态管理
  const [selectedMode, setSelectedMode] = useState<ConversationMode>(conversationModes[0]);
  const [selectedModels, setSelectedModels] = useState<Model[]>([availableModels[0]]);
  const [conversations, setConversations] = useState<Array<{ id: string; model: Model; messages: any[] }>>(
    [{ id: '1', model: availableModels[0], messages: [] }]
  );
  const [globalInput, setGlobalInput] = useState('');
  const [expandedInputs, setExpandedInputs] = useState<Set<string>>(new Set());

  // 获取API配置
  const getApiUrl = () => {
    const localConfig = getEffectiveApiConfigSync();
    return localConfig.baseUrl || 'http://localhost:5000';
  };

  // 获取用户信息
  const fetchUserInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const apiUrl = getApiUrl();
      console.log('🔗 获取用户信息请求地址:', `${apiUrl}/api/auth/me`);
      const response = await fetch(`${apiUrl}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (response.ok && data.user) {
        setUserInfo({
          id: data.user.id || '',
          username: data.user.username || '',
          email: data.user.email || '',
          role: data.user.role || '',
          avatar: data.user.avatar_url || ''
        });
        setIsLoggedIn(true);
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  };

  // 处理退出登录
  const handleLogout = async () => {
    try {
      // 清理本地存储和状态
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsLoggedIn(false);
      setUserInfo(null);
      setShowUserMenu(false);
      // 跳转到登录页面
      router.push('/login');
    } catch (error) {
      console.error('退出登录失败:', error);
    }
  };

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
      
      console.log('✅ 多模型对话使用AI聚合平台配置:', {
        baseUrl: aiAggregationConfig.baseUrl,
        hasBearerToken: !!bearerToken,
        hasConfigApiKey: !!configApiKey,
        finalApiKey: apiKey ? '已获取' : '未找到'
      });
      
      if (apiKey) {
        return {
          baseUrl: aiAggregationConfig.baseUrl || 'https://ai.comfly.chat',
          apiKey: apiKey
        };
      } else {
        console.warn('⚠️ AI聚合平台配置存在但未找到API密钥');
      }
    }
    
    // 回退到硬编码配置
    console.log('⚠️ 多模型对话使用默认AI聚合平台配置');
    return {
      baseUrl: 'https://ai.comfly.chat',
      apiKey: 'sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr'
    };
  };

  // 检查登录状态
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      setIsLoggedIn(true);
      setUserInfo(JSON.parse(user));
    } else {
      fetchUserInfo();
    }
  }, []);

  // 页面初始化时获取用户信息
  useEffect(() => {
    fetchUserInfo();
  }, []);

  // 选择对话模式
  const handleModeChange = (mode: ConversationMode) => {
    setSelectedMode(mode);
    
    // 为不同对话窗口分配不同的模型，确保多样化
    const getDifferentModels = (count: number) => {
      // 定义优先顺序：每个厂商的顶级模型优先
      const priorityOrder = [
        availableModels.find(m => m.id === 'gpt-5.1-chat-latest'), // OpenAI 最新
        availableModels.find(m => m.id === 'claude-3-7-sonnet-20250219'), // Claude 最新
        availableModels.find(m => m.id === 'gemini-3-pro-preview'), // Gemini 最新
        availableModels.find(m => m.id === 'grok-4'), // Grok 最新
        availableModels.find(m => m.id === 'deepseek-v3-1-250821'), // DeepSeek 最新
        availableModels.find(m => m.id === 'chatgpt-4o-latest'), // GPT-4O
        availableModels.find(m => m.id === 'claude-3-5-sonnet-latest'), // Claude 3.5
        availableModels.find(m => m.id === 'gemini-2.5-flash'), // Gemini 2.5
        availableModels.find(m => m.id === 'deepseek-r1'), // DeepSeek R1
        availableModels.find(m => m.id === 'grok-3'), // Grok 3
      ].filter(Boolean) as Model[]; // 过滤掉undefined
      
      // 如果优先模型不够，从剩余模型中补充
      const remainingModels = availableModels.filter(m => 
        !priorityOrder.some(pm => pm.id === m.id)
      );
      
      const allModels = [...priorityOrder, ...remainingModels];
      return allModels.slice(0, count);
    };
    
    const selectedDifferentModels = getDifferentModels(mode.count);
    
    setSelectedModels(selectedDifferentModels);
    
    // 更新对话，确保每个窗口都有不同的模型
    const newConversations = selectedDifferentModels.map((model, index) => ({
      id: `${index + 1}`,
      model: model,
      messages: []
    }));
    
    setConversations(newConversations);
    
    // 已移除详细日志以提高性能
  };

  // 更新对话模型
  const handleConversationModelChange = (conversationId: string, model: Model) => {
    setConversations(prev => 
      prev.map(conv => 
        conv.id === conversationId ? { ...conv, model } : conv
      )
    );
  };

  // 切换输入框展开状态
  const toggleInputExpansion = (conversationId: string) => {
    setExpandedInputs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(conversationId)) {
        newSet.delete(conversationId);
      } else {
        newSet.add(conversationId);
      }
      return newSet;
    });
  };

  // 流式API调用函数 - 实现逐字显示
  const callAIModelStream = async (
    model: Model, 
    message: string, 
    onChunk: (chunk: string) => void,
    onComplete: (fullContent: string) => void,
    onError: (error: string) => void
  ) => {
    try {
      const apiConfig = getApiConfig();
      const requestBody = {
        model: model.id,
        messages: [
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
        top_p: 0.9,
        stream: true, // 启用流式响应
        presence_penalty: 0.6,
        frequency_penalty: 0.3
      };
      
      const response = await fetch(`${apiConfig.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          'Authorization': `Bearer ${apiConfig.apiKey}`
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        
        // 根据API文档提供精确的错误信息
        if (response.status === 400) {
          onError(`${model.icon} ${model.name}: 请求参数错误 (400)`);
        } else if (response.status === 401) {
          onError(`${model.icon} ${model.name}: API密钥无效或过期 (401)`);
        } else if (response.status === 404) {
          onError(`${model.icon} ${model.name}: 模型ID不存在 (${model.id}) (404)`);
        } else if (response.status === 429) {
          onError(`${model.icon} ${model.name}: 请求频率限制，请稍后重试 (429)`);
        } else {
          onError(`${model.icon} ${model.name}: API错误 (${response.status})`);
        }
        return;
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = '';

      if (!reader) {
        onError(`${model.icon} ${model.name}: 无法读取响应流`);
        return;
      }

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            
            if (data === '[DONE]') {
              onComplete(fullContent);
              return;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              
              if (content) {
                fullContent += content;
                onChunk(`${model.icon} ${content}`);
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      }
    } catch (error) {
      onError(`${model.icon} ${model.name}: 网络连接失败`);
    }
  };

  // 非流式API调用（备用方案）
  const callAIModel = async (model: Model, message: string): Promise<string> => {
    try {
      const apiConfig = getApiConfig();
      const requestBody = {
        model: model.id,
        messages: [
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
        top_p: 0.9,
        stream: false,
        presence_penalty: 0.6,
        frequency_penalty: 0.3
      };
      
      const response = await fetch(`${apiConfig.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${apiConfig.apiKey}`
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        if (response.status === 400) {
          return `${model.icon} ${model.name}: 请求参数错误`;
        } else if (response.status === 401) {
          return `${model.icon} ${model.name}: API密钥无效`;
        } else if (response.status === 404) {
          return `${model.icon} ${model.name}: 模型不存在`;
        } else if (response.status === 429) {
          return `${model.icon} ${model.name}: 请求频率限制`;
        } else {
          return `${model.icon} ${model.name}: API错误 (${response.status})`;
        }
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      
      if (!content) {
        return `${model.icon} ${model.name}: 返回空内容`;
      }
      
      return `${model.icon} ${content}`;
    } catch (error) {
      return `${model.icon} ${model.name}: 网络连接失败`;
    }
  };

  // 全局发送消息 - 恢复稳定的非流式模式
  const handleGlobalSend = async () => {
    if (!globalInput.trim()) return;
    
    const userMessage = globalInput;
    setGlobalInput('');
    
    // 向所有对话窗口添加用户消息和思考状态
    setConversations(prev => 
      prev.map(conv => ({
        ...conv,
        messages: [
          ...conv.messages,
          { type: 'user', content: userMessage, timestamp: Date.now() },
          { type: 'assistant', content: `${conv.model.icon} ${conv.model.name} 正在思考...`, timestamp: Date.now(), loading: true }
        ]
      }))
    );

    // 并行调用所有模型
    const promises = conversations.map(async (conv) => {
      try {
        const response = await callAIModel(conv.model, userMessage);
        return { conversationId: conv.id, response };
      } catch (error) {
        return { 
          conversationId: conv.id, 
          response: `${conv.model.icon} ${conv.model.name} 响应失败: ${error instanceof Error ? error.message : '未知错误'}` 
        };
      }
    });

    // 等待所有响应
    const responses = await Promise.all(promises);
    
    // 更新对话窗口，移除loading并添加AI回复
    responses.forEach(({ conversationId, response }) => {
      setConversations(prev => 
        prev.map(conv => {
          if (conv.id === conversationId) {
            // 移除loading消息并添加AI回复
            const filteredMessages = conv.messages.filter(msg => !msg.loading);
            return {
              ...conv,
              messages: [
                ...filteredMessages,
                { type: 'assistant', content: response, timestamp: Date.now() }
              ]
            };
          }
          return conv;
        })
      );
    });
  };

  // 清空所有对话
  const handleClearAllConversations = () => {
    setConversations(prev => 
      prev.map(conv => ({
        ...conv,
        messages: []
      }))
    );
  };

  // 导出对话记录
  const handleExportConversations = () => {
    const exportData = conversations.map(conv => ({
      model: conv.model.name,
      provider: conv.model.provider,
      messages: conv.messages.map(msg => ({
        type: msg.type,
        content: msg.content,
        timestamp: new Date(msg.timestamp).toLocaleString()
      }))
    }));
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat_export_${new Date().getTime()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // 单独发送消息 - 恢复稳定的非流式模式
  const handleIndividualSend = async (conversationId: string, message: string) => {
    if (!message.trim()) return;
    
    const conversation = conversations.find(conv => conv.id === conversationId);
    if (!conversation) return;
    
    // 添加用户消息和loading状态
    setConversations(prev => 
      prev.map(conv => {
        if (conv.id === conversationId) {
          return {
            ...conv,
            messages: [
              ...conv.messages,
              { type: 'user', content: message, timestamp: Date.now() },
              { type: 'assistant', content: `${conv.model.icon} ${conv.model.name} 正在思考...`, timestamp: Date.now(), loading: true }
            ]
          };
        }
        return conv;
      })
    );

    // 调用AI模型
    try {
      const response = await callAIModel(conversation.model, message);
      
      // 更新对话窗口，移除loading并添加回复
      setConversations(prev => 
        prev.map(conv => {
          if (conv.id === conversationId) {
            // 移除loading消息并添加AI回复
            const filteredMessages = conv.messages.filter(msg => !msg.loading);
            return {
              ...conv,
              messages: [
                ...filteredMessages,
                { type: 'assistant', content: response, timestamp: Date.now() }
              ]
            };
          }
          return conv;
        })
      );
    } catch (error) {
      // 处理错误
      setConversations(prev => 
        prev.map(conv => {
          if (conv.id === conversationId) {
            const filteredMessages = conv.messages.filter(msg => !msg.loading);
            return {
              ...conv,
              messages: [
                ...filteredMessages,
                { 
                  type: 'assistant', 
                  content: `${conversation.model.icon} ${conversation.model.name} 响应失败: ${error instanceof Error ? error.message : '未知错误'}`, 
                  timestamp: Date.now() 
                }
              ]
            };
          }
          return conv;
        })
      );
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex flex-col">
      {/* 内容层 */}
      <div className="h-full flex flex-col">
        {/* 标题部分 - 与登录页完全一致 */}
        <div className="text-center pt-8 pb-4 flex-shrink-0 relative">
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
          <div className="fixed top-0 right-0 z-[60] p-4 lg:p-6">
            {userInfo ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-3 p-2 lg:p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-cyan-100"
                >
                  {userInfo.avatar ? (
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
                    <div className="text-xs text-cyan-600">AI对话</div>
                  </div>
                  <i className={`ri-arrow-down-s-line text-cyan-600 text-lg transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`}></i>
                </button>
                
                {/* 下拉菜单 */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-cyan-100 overflow-hidden z-50">
                    <div className="p-2">
                      <button
                        onClick={() => {
                          router.push('/profile');
                          setShowUserMenu(false);
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-lg transition-all duration-200 group"
                      >
                        <i className="ri-user-line text-gray-500 group-hover:text-cyan-600 text-lg"></i>
                        <span className="font-medium">个人资料</span>
                      </button>
                      <button
                        onClick={() => {
                          router.push('/workflow/new');
                          setShowUserMenu(false);
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-lg transition-all duration-200 group"
                      >
                        <i className="ri-dashboard-line text-gray-500 group-hover:text-cyan-600 text-lg"></i>
                        <span className="font-medium">工作台</span>
                      </button>
                      <div className="border-t border-gray-200 my-2"></div>
                      <button
                        onClick={() => {
                          handleLogout();
                          setShowUserMenu(false);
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
            <p className="text-4xl lg:text-6xl text-white font-extrabold text-center drop-shadow-2xl">多模型全能对话超级大脑</p>
          </div>
            
          {/* 分隔线 - 与登录页完全一致 */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-200 to-transparent h-8 lg:h-12 opacity-50 blur-sm"></div>
            <div className="border-b-2 border-gray-300 relative z-10"></div>
          </div>
        </div>
        
        {/* 主要内容部分 - 占满剩余空间，减少留白 */}
        <div className="flex-1 px-2 py-2 overflow-hidden">
          <div className="w-full h-full">
            <div className="grid grid-cols-1 lg:grid-cols-8 gap-4 h-full">
              {/* 左侧控制面板 */}
              <div className="lg:col-span-1 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-4 h-full overflow-y-auto max-w-xs">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  对话设置
                </h3>
                
                {/* 对话数量选择 */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    选择模型数量
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {conversationModes.map(mode => (
                      <button
                        key={mode.id}
                        onClick={() => handleModeChange(mode)}
                        className={`py-3 px-2 rounded-xl transition-all duration-200 flex flex-col items-center justify-center space-y-1 ${
                          selectedMode.id === mode.id
                            ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-white shadow-lg scale-105'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border-2 border-transparent hover:border-cyan-200'
                        }`}
                      >
                        <div className={`text-2xl font-bold ${
                          selectedMode.id === mode.id ? 'text-white' : 'text-cyan-500'
                        }`}>
                          {mode.id}
                        </div>
                        <span className="text-xs font-medium">
                          {mode.name}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 text-center">
                    <span className="text-xs bg-cyan-100 text-cyan-700 px-3 py-1 rounded-full">
                      当前选择: {selectedMode.name}
                    </span>
                  </div>
                </div>
                
                {/* 已选择的模型列表 */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-sm font-medium text-gray-700">
                      当前对话模型分配
                    </label>
                    <span className="text-xs bg-cyan-100 text-cyan-700 px-2 py-1 rounded-full">
                      {selectedModels.length}个不同模型
                    </span>
                  </div>
                  <div className="space-y-2">
                    {selectedModels.map((model, index) => (
                      <div key={index} className="bg-gradient-to-r from-cyan-50 to-blue-50 p-3 rounded-lg border border-cyan-200 hover:border-cyan-300 transition-colors duration-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></div>
                            <span className="text-sm font-medium text-gray-900">窗口 {index + 1}</span>
                            {model.iconPath ? (
                              <img 
                                src={model.iconPath} 
                                alt={model.name} 
                                className="w-6 h-6 rounded-lg object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <span className="text-lg">{model.icon}</span>
                            )}
                          </div>
                          <div className="text-right">
                            <span className="text-xs bg-white px-2 py-1 rounded-full text-gray-700 font-medium">
                              {model.name}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 mt-1 flex items-center">
                          <span className="mr-2">{model.provider}</span>
                          <span className="text-gray-400">•</span>
                          <span className="ml-2 text-gray-500">{model.description}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                  {selectedModels.length > 1 && (
                    <div className="mt-3 p-2 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-xs text-green-700 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        已分配不同厂家的模型进行对比
                      </p>
                    </div>
                  )}
                </div>
                
                {/* 快速操作 */}
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    快速操作
                  </h4>
                  <div className="space-y-2">
                    <button 
                      onClick={() => globalInput.trim() && handleGlobalSend()}
                      disabled={!globalInput.trim()}
                      className="w-full bg-white/80 backdrop-blur-lg text-cyan-700 border border-cyan-200 px-3 py-3 rounded-xl text-sm font-medium hover:bg-cyan-50 hover:border-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>开始所有对话</span>
                    </button>
                    <button 
                      onClick={handleClearAllConversations}
                      className="w-full bg-white/80 backdrop-blur-lg text-gray-700 border border-gray-200 px-3 py-3 rounded-xl text-sm font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>清空所有对话</span>
                    </button>
                    <button 
                      onClick={handleExportConversations}
                      className="w-full bg-white/80 backdrop-blur-lg text-gray-700 border border-gray-200 px-3 py-3 rounded-xl text-sm font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>导出对话记录</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 右侧对话区域 */}
              <div className="lg:col-span-7 h-full flex flex-col">
                {/* 对话窗口网格 - 占用除输入框外的所有空间 */}
                <div className={`grid ${selectedMode.gridCols} gap-4 flex-1 overflow-hidden`}>
                  {conversations.map((conversation) => (
                    <div key={conversation.id} className="bg-gray-50/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200/50 h-full flex flex-col overflow-hidden">
                      {/* 对话窗口头部 */}
                      <div className="bg-gradient-to-r from-cyan-500 to-cyan-600 p-3 flex items-center justify-between flex-shrink-0">
                        <div className="flex items-center space-x-2">
                          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                          </svg>
                          <span className="text-white font-semibold text-sm">对话 {conversation.id}</span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {/* 展开按钮 */}
                          <button
                            onClick={() => toggleInputExpansion(conversation.id)}
                            className="text-white hover:bg-white/20 p-1 rounded transition-colors duration-200"
                            title={expandedInputs.has(conversation.id) ? "收起输入框" : "展开输入框"}
                          >
                            <svg 
                              className={`w-4 h-4 transform transition-transform duration-200 ${expandedInputs.has(conversation.id) ? 'rotate-180' : ''}`} 
                              fill="none" 
                              stroke="currentColor" 
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          
                          {/* 模型选择下拉菜单 */}
                          <div className="relative group duration-200">
                            <button className="bg-white/20 backdrop-blur-lg text-white text-xs px-3 py-1.5 rounded-lg border border-white/30 hover:bg-white/30 transition-all duration-200 flex items-center space-x-1 min-w-[120px]">
                              {conversation.model.iconPath ? (
                                <img 
                                  src={conversation.model.iconPath} 
                                  alt={conversation.model.name} 
                                  className="w-4 h-4 rounded object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              ) : (
                                <span className="text-sm">{conversation.model.icon}</span>
                              )}
                              <span className="truncate max-w-[80px]">{conversation.model.name}</span>
                              <svg className="w-3 h-3 transform group-hover:rotate-180 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                            
                            {/* 下拉菜单 */}
                            <div className="absolute right-0 top-full w-64 bg-white rounded-lg shadow-xl border border-gray-200 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-1 group-hover:translate-y-0">
                              <div className="max-h-64 overflow-y-auto">
                                {availableModels.map(model => (
                                  <button
                                    key={model.id}
                                    onClick={() => handleConversationModelChange(conversation.id, model)}
                                    className={`w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors duration-200 flex items-start space-x-2 ${
                                      conversation.model.id === model.id ? 'bg-cyan-50 border-l-4 border-cyan-500' : ''
                                    }`}
                                  >
                                    {model.iconPath ? (
                                      <img 
                                        src={model.iconPath} 
                                        alt={model.name} 
                                        className="w-5 h-5 rounded object-cover mt-0.5"
                                        onError={(e) => {
                                          e.currentTarget.style.display = 'none';
                                        }}
                                      />
                                    ) : (
                                      <span className="text-lg mt-0.5">{model.icon}</span>
                                    )}
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-gray-900 text-sm truncate">{model.name}</div>
                                      <div className="text-xs text-gray-500 truncate">{model.provider}</div>
                                      <div className="text-xs text-gray-400 mt-0.5">{model.description}</div>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
{/* 对话内容区域 - 固定高度，带滚动条 */}
<div 
  className="overflow-y-auto p-4 space-y-4"
  style={{
    height: 'calc(100vh - 450px)', // 固定高度计算
    minHeight: '350px'
  }}
>
  {/* 渲染消息 */}
  {conversation.messages.length === 0 ? (
    <div className="flex items-start space-x-3">
      <div className="flex-1">
        <div className="bg-gray-100 rounded-lg p-4 text-gray-800">
          你好！我是{conversation.model.name}，很高兴为您服务。请问有什么可以帮助您的吗？
        </div>
        <div className="text-xs text-gray-500 mt-1">
          {conversation.model.name}
        </div>
      </div>
    </div>
  ) : (
    conversation.messages.map((message, index) => (
      <div key={index} className="flex items-start space-x-3">
        {message.type === 'assistant' ? (
          <div className="flex-1">
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 prose prose-sm max-w-none">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {conversation.model.name}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex justify-end">
            <div className="bg-cyan-500 text-white rounded-lg p-4 max-w-[80%] whitespace-pre-wrap break-words shadow-sm">
              <p className="text-sm whitespace-pre-wrap break-words">
                {message.content}
              </p>
            </div>
          </div>
        )}
      </div>
    ))
  )}
</div>

                      
                      {/* 可收起的输入区域 */}
                      {expandedInputs.has(conversation.id) && (
                        <div className="p-3 bg-white border-t flex-shrink-0">
                          <div className="flex space-x-2">
                            <input
                              type="text"
                              placeholder={`单独向 ${conversation.model.name} 提问...`}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                              onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                  handleIndividualSend(conversation.id, e.currentTarget.value);
                                  e.currentTarget.value = '';
                                }
                              }}
                            />
                            <button 
                              onClick={(e) => {
                                const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                handleIndividualSend(conversation.id, input.value);
                                input.value = '';
                              }}
                              className="bg-cyan-500 text-white p-2 rounded-lg hover:bg-cyan-600 transition-colors duration-200"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* 全局输入区域 */}
                <div className="mt-4 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-4 flex-shrink-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                      </svg>
                      <span className="text-sm font-medium text-gray-700">全局消息输入</span>
                    </div>
                    <span className="text-xs bg-cyan-100 text-cyan-700 px-2 py-1 rounded-full">
                      发送给所有 {conversations.length} 个模型
                    </span>
                  </div>
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      value={globalInput}
                      onChange={(e) => setGlobalInput(e.target.value)}
                      placeholder="输入消息，将同时发送给所有模型..."
                      className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleGlobalSend();
                        }
                      }}
                    />
                    <button 
                      onClick={handleGlobalSend}
                      disabled={!globalInput.trim()}
                      className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-cyan-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 shadow-lg hover:shadow-xl"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      <span>发送给全部</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}