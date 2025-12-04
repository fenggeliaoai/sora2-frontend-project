'use client';

import React, { createContext, useContext, useCallback, useEffect, useState, ReactNode } from 'react';
import { getApiConfig } from './apiConfig';
import { getEffectiveApiConfigSync, preloadConfigFromJson } from './localConfig';

// 服务配置接口定义
export interface ServiceConfig {
  id: string;
  serviceType: string;
  serviceName: string;
  baseUrl: string;
  configData: Record<string, any>;
  decryptedData?: Record<string, any>;
  encrypted_data?: string | any;
  isActive: boolean;
  isDefault: boolean;
  connectionStatus: 'unknown' | 'connected' | 'failed' | 'testing';
  lastTestAt?: string;
  lastTestResult?: any;
  createdAt: string;
  updatedAt: string;
}

// 服务类型定义
export interface ServiceType {
  id: number;
  type_code: string;
  type_name: string;
  description: string;
  defaultPort: number;
  requiredFields: Record<string, any>;
  optionalFields: Record<string, any>;
  isActive: boolean;
}

// 配置上下文类型
interface ConfigContextType {
  // 状态
  configs: Record<string, ServiceConfig>;
  serviceTypes: ServiceType[];
  loading: boolean;
  error: string | null;
  
  // 方法
  refreshConfigs: () => Promise<void>;
  createConfig: (configData: any) => Promise<string>;
  updateConfig: (configId: string, configData: any) => Promise<void>;
  deleteConfig: (configId: string) => Promise<void>;
  testConnection: (configId: string) => Promise<boolean>;
  getServiceUrl: (serviceType: string, endpoint?: string) => string;
  
  // 配置管理
  getConfigByServiceType: (serviceType: string) => ServiceConfig | null;
  setDefaultConfig: (configId: string) => Promise<void>;
  
  // 认证状态
  isUserLoggedIn: () => boolean;
}

// 创建上下文
const ConfigContext = createContext<ConfigContextType | null>(null);

// API客户端类
class ConfigApiClient {
  private baseUrl: string;
  
  constructor() {
    // 优先使用新的配置系统，fallback到旧的配置系统
    try {
      const localConfig = getEffectiveApiConfigSync();
      this.baseUrl = localConfig.baseUrl;
      console.log('🔧 ConfigApiClient 使用配置地址:', this.baseUrl);
    } catch (error) {
      console.warn('🔧 ConfigApiClient 配置加载失败，使用默认配置:', error);
      const apiConfig = getApiConfig();
      this.baseUrl = apiConfig.MAIN_API;
      console.log('🔧 ConfigApiClient 使用默认地址:', this.baseUrl);
    }
  }
  
  private async request(endpoint: string, options: RequestInit = {}, retryCount = 0): Promise<any> {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }
    
    // 直接拼接完整URL
    const url = `${this.baseUrl}${endpoint}`;
    const maxRetries = 3;
    const retryDelay = 1000; // 1秒
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: '请求失败' }));
        
        // 特别处理认证失败
        if (response.status === 401 || response.status === 403) {
          // 清除无效 token 和用户信息
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // 只有在不是登录页面时才重定向
            const currentPath = window.location.pathname;
            if (currentPath !== '/login' && currentPath !== '/register') {
              console.log('认证失败，重定向到登录页');
              window.location.href = '/login';
            }
          }
          throw new Error('登录状态已过期，请重新登录');
        }
        
        // 对于服务器错误(5xx)或网络错误，进行重试
        if (response.status >= 500 && retryCount < maxRetries) {
          console.log(`🔄 请求失败 ${response.status}，第${retryCount + 1}次重试...`);
          await new Promise(resolve => setTimeout(resolve, retryDelay * (retryCount + 1)));
          return this.request(endpoint, options, retryCount + 1);
        }
        
        throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      return response.json();
    } catch (error) {
      // 网络错误重试
      const errorMessage = error instanceof Error ? error.message : String(error);
      if ((error instanceof TypeError || errorMessage.includes('fetch')) && retryCount < maxRetries) {
        console.log(`🔄 网络错误，第${retryCount + 1}次重试...`, errorMessage);
        await new Promise(resolve => setTimeout(resolve, retryDelay * (retryCount + 1)));
        return this.request(endpoint, options, retryCount + 1);
      }
      
      throw error;
    }
  }
  
  async getUserConfigs(): Promise<ServiceConfig[]> {
    const result = await this.request('/api/user/service-configs');
    return result.configs || [];
  }
  
  async getServiceTypes(): Promise<ServiceType[]> {
    const result = await this.request('/api/service-types');
    return result.service_types || [];
  }
  
  async createConfig(configData: any): Promise<string> {
    const result = await this.request('/api/user/service-configs', {
      method: 'POST',
      body: JSON.stringify(configData),
    });
    return result.config_id;
  }
  
  async updateConfig(configId: string, configData: any): Promise<void> {
    await this.request(`/api/user/service-configs/${configId}`, {
      method: 'PUT',
      body: JSON.stringify(configData),
    });
  }
  
  async deleteConfig(configId: string): Promise<void> {
    await this.request(`/api/user/service-configs/${configId}`, {
      method: 'DELETE',
    });
  }
  
  async testConnection(configId: string): Promise<any> {
    const result = await this.request(`/api/user/service-configs/${configId}/test`, {
      method: 'POST',
    });
    return result.test_result;
  }
}

// 配置提供者组件
export const ConfigProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [configs, setConfigs] = useState<Record<string, ServiceConfig>>({});
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const apiClient = new ConfigApiClient();
  
  // 加载用户配置
  const loadConfigs = useCallback(async () => {
    try {
      // 检查是否有有效的token，如果没有则跳过加载
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (!token) {
        console.log('=== 跳过配置加载：用户未登录 ===');
        setLoading(false);
        setError(null);
        return;
      }
      
      console.log('=== 开始加载服务配置 ===');
      setLoading(true);
      setError(null);
      
      console.log('正在调用API获取配置和服务类型...');
      
      // 分别获取数据，避免单个请求失败影响整体
      let configsData: any[] = [];
      let serviceTypesData: ServiceType[] = [];
      
      try {
        configsData = await apiClient.getUserConfigs();
      } catch (configError) {
        // 尝试从缓存加载用户配置
        try {
          const cachedConfigs = localStorage.getItem('userServiceConfigs');
          if (cachedConfigs && cachedConfigs !== 'undefined') {
            const parsedConfigs = JSON.parse(cachedConfigs);
          }
        } catch (cacheError) {
          console.error('📦 缓存配置也无法加载:', cacheError);
        }
      }
  
      try {
        serviceTypesData = await apiClient.getServiceTypes();
        console.log('✅ 服务类型获取成功');
      } catch (serviceError) {
        // 尝试从缓存加载服务类型
        try {
          const cachedTypes = localStorage.getItem('serviceTypes');
          if (cachedTypes && cachedTypes !== 'undefined') {
            serviceTypesData = JSON.parse(cachedTypes) as ServiceType[];

          }
        } catch (cacheError) {
          console.error('📦 缓存服务类型也无法加载:', cacheError);
        }
      }
           
     
      // 转换配置数据为映射 - 正确处理API返回的数组结构
      const configMap: Record<string, ServiceConfig> = {};
      
      // 处理配置数组
      if (Array.isArray(configsData)) {
        if (configsData.length === 0) {
          console.warn('配置数组为空，用户还没有创建任何服务配置');
        }
        
        configsData.forEach((config: any, index: number) => {
          // 验证必要字段
          const requiredFields = ['id', 'type_code', 'config_name', 'base_url'];
          const missingFields = requiredFields.filter(field => !config[field]);
          
          if (missingFields.length > 0) {
            console.error(`配置${index}缺少必要字段:`, missingFields);
            return; // 跳过这个配置
          }
          
          // 验证type_code
          if (!config.type_code || typeof config.type_code !== 'string') {
            console.error(`配置${index}的type_code无效:`, config.type_code);
            return;
          }
          
          // 处理config_data字段
          let parsedConfigData = {};
          try {
            parsedConfigData = typeof config.config_data === 'string' 
              ? JSON.parse(config.config_data) 
              : (config.config_data || {});
          } catch (e) {
            console.error(`配置${index}的config_data解析失败:`, e);
            parsedConfigData = {};
          }
          
          const serviceConfig: ServiceConfig = {
            id: config.id,
            serviceType: config.type_code,
            serviceName: config.config_name,
            baseUrl: config.base_url,
            configData: parsedConfigData,
            decryptedData: config.decrypted_data || {},
            encrypted_data: config.encrypted_data,
            isActive: config.is_active !== false,
            isDefault: config.is_default || false,
            connectionStatus: config.connection_status || 'unknown',
            lastTestAt: config.last_test_at,
            lastTestResult: config.last_test_result,
            createdAt: config.created_at,
            updatedAt: config.updated_at,
          };
          
          // 检查是否重复的type_code
          if (configMap[config.type_code]) {
            console.warn(`发现重复的服务类型配置: ${config.type_code}`);
          }
          
          // 使用type_code作为映射键
          configMap[config.type_code] = serviceConfig;
        });
        
      } else {
        console.error('API返回的configs不是数组格式，实际类型:', typeof configsData);
      }
      
      setConfigs(configMap);
      setServiceTypes(serviceTypesData);
      
      console.log(`✅ 配置加载成功: ${Object.keys(configMap).length}个服务配置，${serviceTypesData.length}个服务类型`);
      
      // 缓存到 localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('userServiceConfigs', JSON.stringify(configMap));
        localStorage.setItem('serviceTypes', JSON.stringify(serviceTypesData));
      }
      
    } catch (err) {
      console.error('=== 配置加载失败 ===', err);
      const errorMessage = err instanceof Error ? err.message : '配置加载失败';
      console.error('错误信息:', errorMessage);
      setError(errorMessage);
      
      // 尝试从缓存加载
      if (typeof window !== 'undefined') {
        try {
          const cachedConfigs = localStorage.getItem('userServiceConfigs');
          const cachedTypes = localStorage.getItem('serviceTypes');
          
          if (cachedConfigs && cachedConfigs !== 'undefined') {
            console.log('从缓存加载服务配置');
            setConfigs(JSON.parse(cachedConfigs) as Record<string, ServiceConfig>);
          }
          if (cachedTypes && cachedTypes !== 'undefined') {
            console.log('从缓存加载服务类型');
            setServiceTypes(JSON.parse(cachedTypes) as ServiceType[]);
          }
        } catch (cacheError) {
          console.error('缓存数据解析失败:', cacheError);
          // 清除损坏的缓存
          localStorage.removeItem('userServiceConfigs');
          localStorage.removeItem('serviceTypes');
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);
  
  // 创建配置
  const createConfig = useCallback(async (configData: any): Promise<string> => {
    try {
      const configId = await apiClient.createConfig(configData);
      // 🔧 移除立即刷新，避免双重刷新问题
      // 刷新由调用方控制（如ServiceConfigTab中的延迟刷新）
      console.log('✅ 配置创建成功，配置ID:', configId);
      return configId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '创建配置失败';
      throw new Error(errorMessage);
    }
  }, []);
  
  // 更新配置
  const updateConfig = useCallback(async (configId: string, configData: any): Promise<void> => {
    try {
      console.log("configData的修改数据：",configData);
      await apiClient.updateConfig(configId, configData);
      // 🔧 移除立即刷新，避免双重刷新问题
      console.log('✅ 配置更新成功，配置ID:', configId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新配置失败';
      throw new Error(errorMessage);
    }
  }, []);
  
  // 删除配置
  const deleteConfig = useCallback(async (configId: string): Promise<void> => {
    try {
      await apiClient.deleteConfig(configId);
      // 🔧 移除立即刷新，避免双重刷新问题
      console.log('✅ 配置删除成功，配置ID:', configId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '删除配置失败';
      throw new Error(errorMessage);
    }
  }, []);
  
  // 测试连接
  const testConnection = useCallback(async (configId: string): Promise<boolean> => {
    try {
      // 更新测试状态
      setConfigs(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (updated[key].id === configId) {
            updated[key] = { ...updated[key], connectionStatus: 'testing' };
          }
        });
        return updated;
      });
      
      const result = await apiClient.testConnection(configId);
      
      // 更新测试结果
      setConfigs(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (updated[key].id === configId) {
            updated[key] = {
              ...updated[key],
              connectionStatus: result.status,
              lastTestAt: result.tested_at,
              lastTestResult: result
            };
          }
        });
        return updated;
      });
      
      return result.status === 'connected';
    } catch (err) {
      // 更新失败状态
      setConfigs(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          if (updated[key].id === configId) {
            updated[key] = { ...updated[key], connectionStatus: 'failed' };
          }
        });
        return updated;
      });
      
      const errorMessage = err instanceof Error ? err.message : '测试连接失败';
      throw new Error(errorMessage);
    }
  }, []);
  
  // 获取服务URL
  const getServiceUrl = useCallback((serviceType: string, endpoint = ''): string => {
    const config = configs[serviceType];
    
    if (config && config.isActive && config.baseUrl) {
      // 直接使用配置的baseUrl
      const baseUrl = config.baseUrl.replace(/\/$/, '');
      return `${baseUrl}${endpoint}`;
    }
    
    // 检查是否正在加载中 - 返回空字符串而不是抛出错误
    if (loading) {
      console.warn(`服务配置正在加载中，稍后会自动更新 - 服务类型: ${serviceType}`);
      return '';
    }
    
    // 检查是否有加载错误
    if (error) {
      console.error(`配置加载失败：${error}，请尝试刷新页面或重新登录`);
      return '';
    }
    
    // 如果没有配置，返回空字符串并记录警告
    console.warn(`服务 ${serviceType} 未配置或未激活，请先配置服务地址`);
    return '';
  }, [configs, loading, error]);
  
  // 根据服务类型获取配置
  const getConfigByServiceType = useCallback((serviceType: string): ServiceConfig | null => {
    return configs[serviceType] || null;
  }, [configs]);
  
  // 设置默认配置
  const setDefaultConfig = useCallback(async (configId: string): Promise<void> => {
    try {
      await apiClient.updateConfig(configId, { is_default: true });
      // 🔧 移除立即刷新，避免双重刷新问题
      console.log('✅ 设置默认配置成功，配置ID:', configId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '设置默认配置失败';
      throw new Error(errorMessage);
    }
  }, []);
  
  // 监听configs状态变化
  useEffect(() => {
    if (Object.keys(configs).length > 0) {
      console.log(`🔄 Configs状态更新: ${Object.keys(configs).length}个配置已加载`);
    }
  }, [configs]);
  
  // 检查用户登录状态
  const isUserLoggedIn = useCallback(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    return !!token;
  }, []);

  // 初始化加载 - 只在组件挂载时执行一次
  useEffect(() => {
    // 预加载config.json配置
    preloadConfigFromJson().then(() => {
      console.log('📋 config.json配置预加载完成');
    }).catch(error => {
      console.warn('📋 config.json配置预加载失败:', error);
    });

    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      console.log('🚀 组件初始化，检测到用户已登录，开始加载配置');
      loadConfigs();
    } else {
      console.log('🚀 组件初始化，用户未登录，跳过配置加载');
      setLoading(false);
    }
  }, []); // 🔧 移除依赖项，只在组件挂载时执行一次

  // 监听登录状态变化 - 当用户登录后自动加载配置
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        const token = e.newValue;
        console.log('🔐 检测到登录状态变化:', token ? '已登录' : '已登出');
        
        if (token && !loading) {
          console.log('🔄 用户刚登录，自动加载服务配置');
          loadConfigs();
        } else if (!token) {
          console.log('🔒 用户已登出，清除配置');
          setConfigs({});
          setServiceTypes([]);
          setLoading(false);
          setError(null);
        }
      }
    };

    // 监听自定义登录事件
    const handleLoginEvent = () => {
      console.log('🎉 收到登录成功事件，加载服务配置');
      loadConfigs();
    };

    // 监听storage事件（跨标签页登录/登出）
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
      window.addEventListener('userLoggedIn', handleLoginEvent);
      
      // 同时监听当前页面的登录状态变化（同一页面内登录）
      const checkLoginStatus = () => {
        const token = localStorage.getItem('token');
        const isNowLoggedIn = !!token;
        
        // 🔧 修复新用户无限刷新问题：只检查从无token到有token的变化
        const hadTokenBefore = typeof window !== 'undefined' && (window as any).__hadTokenBefore;
        
        if (isNowLoggedIn && !hadTokenBefore && !loading) {
          console.log('🔄 检测到新登录，自动加载服务配置');
          loadConfigs();
          // 标记已经有token，避免重复加载
          (window as any).__hadTokenBefore = true;
        } else if (!isNowLoggedIn && hadTokenBefore) {
          // 用户登出，重置标记
          (window as any).__hadTokenBefore = false;
        }
      };
      
      // 定期检查登录状态（作为备用机制）
      const intervalId = setInterval(checkLoginStatus, 1000);
      
      return () => {
        window.removeEventListener('storage', handleStorageChange);
        window.removeEventListener('userLoggedIn', handleLoginEvent);
        clearInterval(intervalId);
      };
    }
  }, [loadConfigs, loading]); // 🔧 移除configs依赖，避免无限循环
  
  // 公开的重新加载配置方法
  const refreshConfigs = useCallback(async () => {
    console.log('🔄 手动刷新服务配置');
    await loadConfigs();
  }, [loadConfigs]);
  
  const contextValue: ConfigContextType = {
    configs,
    serviceTypes,
    loading,
    error,
    refreshConfigs,
    createConfig,
    updateConfig,
    deleteConfig,
    testConnection,
    getServiceUrl,
    getConfigByServiceType,
    setDefaultConfig,
    isUserLoggedIn,
  };
  
  return (
    <ConfigContext.Provider value={contextValue}>
      {children}
    </ConfigContext.Provider>
  );
};

// 自定义Hook
export const useConfig = (): ConfigContextType => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
};

// 便捷Hook - 获取特定服务的URL
export const useServiceUrl = (serviceType: string, endpoint = ''): string => {
  const { getServiceUrl } = useConfig();
  return getServiceUrl(serviceType, endpoint);
};

// 便捷Hook - 获取特定服务的配置
export const useServiceConfig = (serviceType: string): ServiceConfig | null => {
  const { getConfigByServiceType } = useConfig();
  return getConfigByServiceType(serviceType);
};