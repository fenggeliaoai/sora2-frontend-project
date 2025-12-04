'use client';

import { useState, useEffect } from 'react';
import { useServiceUrl } from '../../../utils/configContext';
import { getEffectiveApiConfigSync } from '../../../utils/localConfig';

interface ServiceConfig {
  id: string;
  user_id: string;
  service_type_id: number;
  config_name: string;
  base_url: string;
  config_data: any;
  decrypted_data: any;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  type_code: string;
  type_name: string;
  description: string;
}

export default function MiniMaxConfigTab() {
  const mainApiUrl = useServiceUrl('main_api');
  
  // 获取本地API配置
  const getLocalApiUrl = () => {
    const localConfig = getEffectiveApiConfigSync();
    return localConfig.baseUrl;
  };
  
  // 获取最终API地址，优先使用配置文件
  const getApiUrl = () => {
    const localUrl = getLocalApiUrl();
    return localUrl || mainApiUrl;
  };
  const [configs, setConfigs] = useState<{ aiAggregation: ServiceConfig | null }>({
    aiAggregation: null
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [testingStatus, setTestingStatus] = useState<{ [key: string]: 'idle' | 'testing' | 'success' | 'error' }>({
    aiAggregation: 'idle'
  });

  // 表单状态
  const [formData, setFormData] = useState({
    aiAggregation: {
      config_name: 'AI聚合平台配置',
      base_url: 'https://ai.comfly.chat',
      api_key: ''
    }
  });

  const [originalConfigData, setOriginalConfigData] = useState<{
    aiAggregation: any;
  }>({
    aiAggregation: {}
  });

  const [showApiKey, setShowApiKey] = useState({
    aiAggregation: false
  });

  // 加载配置
  const loadConfigs = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${getApiUrl()}/api/user/service-configs/by-types`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          service_type_codes: ['ai_aggregation']
        })
      });
  
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      
      if (result.success && result.configs && result.configs.length > 0) {
        const aiAggregationConfig = result.configs.find((config: ServiceConfig) => config.service_type_id === 13);
        
        const newConfigs = {
          aiAggregation: aiAggregationConfig || null
        };

        const newFormData = { ...formData };
        const newOriginalData = { ...originalConfigData };

        // 处理AI聚合平台配置
        if (aiAggregationConfig) {
          console.log('加载AI聚合平台配置:', aiAggregationConfig);
          newOriginalData.aiAggregation = aiAggregationConfig.config_data || {};
          
          // 尝试从decrypted_data获取，如果没有则从encrypted_data解析
          let bearerToken = '';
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
          } else if (aiAggregationConfig.config_data?.api_key) {
            bearerToken = aiAggregationConfig.config_data.api_key;
          }
          
          newFormData.aiAggregation = {
            config_name: aiAggregationConfig.config_name || 'AI聚合平台配置',
            base_url: aiAggregationConfig.base_url || 'https://ai.comfly.chat',
            api_key: bearerToken
          };
        }

        setConfigs(newConfigs);
        setFormData(newFormData);
        setOriginalConfigData(newOriginalData);
      }
    } catch (error) {
      console.error('加载配置失败:', error);
      setError(error instanceof Error ? error.message : '加载配置失败');
    } finally {
      setLoading(false);
    }
  };

  // 保存配置
  const saveConfig = async (serviceType: 'aiAggregation') => {
    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);

      const currentConfig = configs[serviceType];
      const currentFormData = formData[serviceType];
      const currentOriginalData = originalConfigData[serviceType];

      const configData = {
        service_type_id: 13,
        config_name: currentFormData.config_name,
        base_url: currentFormData.base_url,
        config_data: currentOriginalData,
        encrypted_data: {
          bearer_token: currentFormData.api_key
        }
      };

      let response;
      if (currentConfig) {
        response = await fetch(`${getApiUrl()}/api/user/service-configs/${currentConfig.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(configData)
        });
      } else {
        response = await fetch(`${getApiUrl()}/api/user/service-configs`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(configData)
        });
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        setSuccessMessage('AI聚合平台配置保存成功');
        await loadConfigs();
      } else {
        throw new Error(result.message || '保存失败');
      }
    } catch (error) {
      console.error('保存配置失败:', error);
      setError(error instanceof Error ? error.message : '保存配置失败');
    } finally {
      setSaving(false);
    }
  };

  // 测试AI聚合平台API
  const testAIAggregationApi = async (apiKey: string, baseUrl: string): Promise<boolean> => {
    try {
      const response = await fetch(`${baseUrl}/v1/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        signal: AbortSignal.timeout(10000) // 10秒超时
      });

      return response.ok;
    } catch (error) {
      console.error('AI聚合平台API测试失败:', error);
      return false;
    }
  };

  // 测试配置
  const testConfig = async (serviceType: 'aiAggregation') => {
    const currentConfig = configs[serviceType];
    const currentFormData = formData[serviceType];
    
    if (!currentConfig) {
      setError('请先保存配置');
      return;
    }

    try {
      setError(null);
      setSuccessMessage(null);
      setTestingStatus(prev => ({ ...prev, [serviceType]: 'testing' }));

      // AI聚合平台使用专门的API测试
      const testResult = await testAIAggregationApi(currentFormData.api_key, currentFormData.base_url);

      // 3秒后更新状态
      setTimeout(() => {
        if (testResult) {
          setTestingStatus(prev => ({ ...prev, [serviceType]: 'success' }));
          setSuccessMessage('AI聚合平台连接测试成功');
          
          // 3秒后清除状态
          setTimeout(() => {
            setTestingStatus(prev => ({ ...prev, [serviceType]: 'idle' }));
          }, 3000);
        } else {
          setTestingStatus(prev => ({ ...prev, [serviceType]: 'error' }));
          setError('AI聚合平台测试失败，请检查API Key是否正确或网络是否正常');
          
          setTimeout(() => {
            setTestingStatus(prev => ({ ...prev, [serviceType]: 'idle' }));
          }, 3000);
        }
      }, 3000);

    } catch (error) {
      console.error('测试连接失败:', error);
      setTestingStatus(prev => ({ ...prev, [serviceType]: 'error' }));
      setError('测试过程中发生错误，请稍后重试');
      
      setTimeout(() => {
        setTestingStatus(prev => ({ ...prev, [serviceType]: 'idle' }));
      }, 3000);
    }
  };

  // 处理表单输入变化
  const handleInputChange = (serviceType: 'aiAggregation', field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [serviceType]: {
        ...prev[serviceType],
        [field]: value
      }
    }));
  };

  useEffect(() => {
    loadConfigs();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
        <span className="ml-2 text-gray-600">加载配置中...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">AI平台密钥配置</h2>
        <p className="text-gray-600">配置AI聚合平台的API密钥，用于多模型对话功能</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <div className="flex items-center">
            <i className="ri-error-warning-line mr-2"></i>
            {error}
          </div>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          <div className="flex items-center">
            <i className="ri-check-line mr-2"></i>
            {successMessage}
          </div>
        </div>
      )}

      {/* AI聚合平台配置卡片 */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-6 shadow-sm border border-purple-200/30 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="ri-robot-line text-purple-600 mr-2"></i>
              AI聚合平台配置
            </h3>
            <p className="text-sm text-gray-600 mt-1">多AI模型对话服务配置</p>
          </div>
          {configs.aiAggregation && (
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              configs.aiAggregation.is_active 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-600'
            }`}>
              {configs.aiAggregation.is_active ? '已激活' : '未激活'}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">配置名称</label>
            <input
              type="text"
              value={formData.aiAggregation.config_name}
              onChange={(e) => handleInputChange('aiAggregation', 'config_name', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="AI聚合平台配置"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">API 地址</label>
            <input
              type="url"
              value={formData.aiAggregation.base_url}
              onChange={(e) => handleInputChange('aiAggregation', 'base_url', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="https://ai.comfly.chat"
            />
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">API 密钥</label>
          <div className="relative">
            <input
              type={showApiKey.aiAggregation ? "text" : "password"}
              value={formData.aiAggregation.api_key}
              onChange={(e) => handleInputChange('aiAggregation', 'api_key', e.target.value)}
              className="w-full px-4 py-3 pr-24 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="请输入AI聚合平台API密钥"
            />
            <button
              type="button"
              onClick={() => setShowApiKey(prev => ({ ...prev, aiAggregation: !prev.aiAggregation }))}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              {showApiKey.aiAggregation ? (
                <i className="ri-eye-off-line"></i>
              ) : (
                <i className="ri-eye-line"></i>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            支持 OpenAI、Claude、DeepSeek、Gemini、Grok 等多种AI模型
          </p>
        </div>

        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => saveConfig('aiAggregation')}
              disabled={saving || !formData.aiAggregation.api_key.trim()}
              className="bg-purple-600 text-white px-6 py-2.5 rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>保存中...</span>
                </>
              ) : (
                <>
                  <i className="ri-save-line"></i>
                  <span>保存配置</span>
                </>
              )}
            </button>
            
            <button
              onClick={() => testConfig('aiAggregation')}
              disabled={!configs.aiAggregation || testingStatus.aiAggregation === 'testing'}
              className="bg-gray-600 text-white px-6 py-2.5 rounded-xl hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {testingStatus.aiAggregation === 'testing' ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>测试中...</span>
                </>
              ) : (
                <>
                  <i className="ri-test-tube-line"></i>
                  <span>测试连接</span>
                </>
              )}
            </button>
          </div>

          {testingStatus.aiAggregation !== 'idle' && (
            <div className={`flex items-center space-x-2 ${
              testingStatus.aiAggregation === 'success' ? 'text-green-600' : 
              testingStatus.aiAggregation === 'error' ? 'text-red-600' : 'text-gray-600'
            }`}>
              {testingStatus.aiAggregation === 'success' && <i className="ri-checkbox-circle-line"></i>}
              {testingStatus.aiAggregation === 'error' && <i className="ri-error-warning-line"></i>}
              {testingStatus.aiAggregation === 'testing' && <i className="ri-loader-4-line animate-spin"></i>}
              <span className="text-sm font-medium">
                {testingStatus.aiAggregation === 'success' ? '连接成功' : 
                 testingStatus.aiAggregation === 'error' ? '连接失败' : '正在测试...'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 使用说明 */}
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-900 mb-2 flex items-center">
          <i className="ri-information-line mr-2"></i>
          使用说明
        </h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• API密钥用于访问多模型对话功能，支持GPT、Claude、DeepSeek等主流AI模型</li>
          <li>• 请确保API密钥有效且有足够的调用额度</li>
          <li>• 配置完成后，可在多模型对话页面中使用</li>
        </ul>
      </div>
    </div>
  );
}