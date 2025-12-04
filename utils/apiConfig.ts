/**
 * API配置管理
 * 统一管理所有API地址，避免硬编码
 */

// API接口配置
export const API_ENDPOINTS = {
  // 生产环境
  production: {
    MAIN_API: 'http://localhost:5000',
    TTS_SERVICE: process.env.NEXT_PUBLIC_TTS_SERVICE || 'http://localhost:8000',
    MATRIX_MANAGEMENT: process.env.NEXT_PUBLIC_MATRIX_MANAGEMENT || 'http://localhost:8888',
    RPA_SERVICE: process.env.NEXT_PUBLIC_RPA_SERVICE || 'http://localhost:8001',
    XHS_API: process.env.NEXT_PUBLIC_XHS_API || 'http://localhost:5005',
    DIFY_WORKFLOW: process.env.NEXT_PUBLIC_DIFY_WORKFLOW || 'http://localhost:80',
    DIGITAL_HUMAN: process.env.NEXT_PUBLIC_DIGITAL_HUMAN || 'http://localhost:15009',
  },
  // 开发环境
  development: {
    MAIN_API: 'http://localhost:5000',
    TTS_SERVICE: process.env.NEXT_PUBLIC_TTS_SERVICE || 'http://localhost:8000',
    MATRIX_MANAGEMENT: process.env.NEXT_PUBLIC_MATRIX_MANAGEMENT || 'http://localhost:8888',
    RPA_SERVICE: process.env.NEXT_PUBLIC_RPA_SERVICE || 'http://localhost:8001',
    XHS_API: process.env.NEXT_PUBLIC_XHS_API || 'http://localhost:5005',
    DIFY_WORKFLOW: process.env.NEXT_PUBLIC_DIFY_WORKFLOW || 'http://localhost:80',
    DIGITAL_HUMAN: process.env.NEXT_PUBLIC_DIGITAL_HUMAN || 'http://localhost:15009',
  }
} as const;

// 获取当前环境的API配置
export const getApiConfig = () => {
  const isDevelopment = process.env.NODE_ENV === 'development';
  return isDevelopment ? API_ENDPOINTS.development : API_ENDPOINTS.production;
};

// API工具函数
export const createApiUrl = (service: keyof typeof API_ENDPOINTS.development): string => {
  const config = getApiConfig();
  return config[service];
};

// 请求配置
export const API_CONFIG = {
  timeout: 30000, // 30秒超时
  retryTimes: 3,
  retryDelay: 1000,
};