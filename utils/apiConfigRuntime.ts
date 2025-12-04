// API配置 - 运行时读取
export interface ApiConfig {
  mainApi: string;
  ttsService: string;
  digitalHumanService: string;
  matrixService: string;
}

// 默认配置
const DEFAULT_CONFIG: ApiConfig = {
  mainApi: 'http://localhost:5000',
  ttsService: 'http://localhost:8000',
  digitalHumanService: 'http://localhost:15009',
  matrixService: 'http://localhost:8888',
};

// 获取配置
export const getApiConfig = (): ApiConfig => {
  try {
    // Electron 环境 - 从进程间通信获取配置
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      return (window as any).electronAPI.getApiConfig?.() || DEFAULT_CONFIG;
    }
    
    // 浏览器环境 - 尝试从本地存储获取
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem('apiConfig');
      if (stored) {
        return JSON.parse(stored);
      }
    }
    
    // 环境变量（构建时注入）
    if (process.env.NEXT_PUBLIC_BACKEND_API_URL) {
      return {
        ...DEFAULT_CONFIG,
        mainApi: process.env.NEXT_PUBLIC_BACKEND_API_URL,
      };
    }
    
    return DEFAULT_CONFIG;
  } catch (error) {
    console.error('Failed to load API config:', error);
    return DEFAULT_CONFIG;
  }
};

// 保存配置到本地存储
export const saveApiConfig = (config: Partial<ApiConfig>) => {
  if (typeof window !== 'undefined' && window.localStorage) {
    const currentConfig = getApiConfig();
    const newConfig = { ...currentConfig, ...config };
    localStorage.setItem('apiConfig', JSON.stringify(newConfig));
  }
};