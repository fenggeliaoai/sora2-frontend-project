/**
 * 本地API配置文件
 * 用于exe打包时的本地API地址配置
 */

export interface LocalApiConfig {
  baseUrl: string;
  timeout: number;
}

// 默认本地API配置
export const DEFAULT_LOCAL_CONFIG: LocalApiConfig = {
  baseUrl: 'http://127.0.0.1:5000',
  timeout: 30000
};

// 开发环境配置
export const DEVELOPMENT_CONFIG: LocalApiConfig = {
  baseUrl: 'http://127.0.0.1:5000',
  timeout: 30000
};

// 生产环境配置（exe打包后使用）
export const PRODUCTION_CONFIG: LocalApiConfig = {
  baseUrl: 'http://14.103.170.18:5000', // 打包后可以修改为实际部署地址
  timeout: 30000
};

/**
 * 获取当前环境配置
 */
export const getLocalApiConfig = (): LocalApiConfig => {
  // 检查是否是生产环境（exe打包后）
  const isProduction = process.env.NODE_ENV === 'production' && !window.location.protocol.includes('http');
  
  if (isProduction) {
    return PRODUCTION_CONFIG;
  }
  
  // 开发环境或有其他配置时使用开发配置
  return DEVELOPMENT_CONFIG;
};

/**
 * 获取本地API基础URL
 */
export const getLocalApiBaseUrl = (): string => {
  return getLocalApiConfig().baseUrl;
};

/**
 * 设置本地API配置（运行时修改，用于exe配置界面）
 */
export const setLocalApiConfig = (config: Partial<LocalApiConfig>) => {
  if (typeof window !== 'undefined') {
    // 存储到localStorage以便持久化
    const currentConfig = getLocalApiConfig();
    const newConfig = { ...currentConfig, ...config };
    localStorage.setItem('localApiConfig', JSON.stringify(newConfig));
  }
};

/**
 * 从localStorage获取用户自定义配置
 */
export const getCustomApiConfig = (): LocalApiConfig | null => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('localApiConfig');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.warn('解析本地API配置失败:', e);
        localStorage.removeItem('localApiConfig');
      }
    }
  }
  return null;
};

/**
 * 从public/config.json加载配置
 */
export const loadConfigFromJson = async (): Promise<LocalApiConfig | null> => {
  try {
    if (typeof window !== 'undefined') {
      const response = await fetch('/config.json');
      if (response.ok) {
        const config = await response.json();
        return config.localApi || null;
      }
    }
  } catch (error) {
    console.warn('加载config.json失败:', error);
  }
  return null;
};

/**
 * 获取最终有效的API配置
 * 优先级：用户自定义配置 > config.json配置 > 环境配置 > 默认配置
 */
export const getEffectiveApiConfig = async (): Promise<LocalApiConfig> => {
  // 1. 检查用户自定义配置
  const customConfig = getCustomApiConfig();
  if (customConfig) {
    return customConfig;
  }

  // 2. 检查config.json配置
  try {
    const jsonConfig = await loadConfigFromJson();
    if (jsonConfig) {
      return jsonConfig;
    }
  } catch (e) {
    console.warn('加载JSON配置失败，使用默认配置');
  }

  // 3. 使用环境配置
  return getLocalApiConfig();
};

/**
 * 同步版本的config.json配置获取
 */
export const loadConfigFromJsonSync = (): LocalApiConfig | null => {
  try {
    if (typeof window !== 'undefined') {
      // 尝试从全局变量获取（如果之前异步加载过）
      const cachedConfig = (window as any).__CACHED_API_CONFIG__;
      if (cachedConfig) {
        return cachedConfig;
      }
      
      // 同步获取：检查是否在浏览器环境中且有fetch
      // 使用XMLHttpRequest进行同步请求（仅作为fallback）
      try {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', '/config.json', false); // 同步请求
        xhr.send();
        
        if (xhr.status === 200) {
          const config = JSON.parse(xhr.responseText);
          // 缓存到全局变量
          (window as any).__CACHED_API_CONFIG__ = config.localApi;
          return config.localApi;
        }
      } catch (syncError) {
        console.warn('同步加载config.json失败，将使用异步加载:', syncError);
      }
    }
  } catch (error) {
    console.warn('加载config.json失败:', error);
  }
  return null;
};

/**
 * 异步预加载配置并缓存
 */
export const preloadConfigFromJson = async (): Promise<void> => {
  try {
    const config = await loadConfigFromJson();
    if (config && typeof window !== 'undefined') {
      (window as any).__CACHED_API_CONFIG__ = config;
    }
  } catch (error) {
    console.warn('预加载配置失败:', error);
  }
};

/**
 * 同步版本的配置获取（用于兼容性）
 * 优先级：用户自定义配置 > config.json配置 > 环境配置 > 默认配置
 */
export const getEffectiveApiConfigSync = (): LocalApiConfig => {
  // 1. 检查用户自定义配置 (localStorage)
  const customConfig = getCustomApiConfig();
  if (customConfig) {
    return customConfig;
  }

  // 2. 检查config.json配置（同步版本）
  const jsonConfig = loadConfigFromJsonSync();
  if (jsonConfig) {
    return jsonConfig;
  }

  // 3. 使用环境配置
  const envConfig = getLocalApiConfig();
  
  return envConfig;
};