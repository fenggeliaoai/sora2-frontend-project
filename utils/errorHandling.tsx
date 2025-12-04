/**
 * 全局错误处理和用户反馈系统
 */

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

// 错误类型定义
export interface AppError {
  id: string;
  type: 'network' | 'validation' | 'permission' | 'system' | 'user';
  title: string;
  message: string;
  details?: string;
  timestamp: number;
  actions?: ErrorAction[];
}

export interface ErrorAction {
  label: string;
  action: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  timestamp: number;
}

// 错误处理Context
interface ErrorContextType {
  errors: AppError[];
  notifications: Notification[];
  addError: (error: Omit<AppError, 'id' | 'timestamp'>) => void;
  removeError: (id: string) => void;
  clearErrors: () => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

const ErrorContext = createContext<ErrorContextType | null>(null);

// 错误处理Provider
export const ErrorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [errors, setErrors] = useState<AppError[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const errorIdCounter = useRef(0);
  const notificationIdCounter = useRef(0);

  const addError = useCallback((error: Omit<AppError, 'id' | 'timestamp'>) => {
    const newError: AppError = {
      ...error,
      id: `error-${++errorIdCounter.current}`,
      timestamp: Date.now(),
    };

    setErrors(prev => [...prev, newError]);

    // 自动移除错误（10分钟后）
    setTimeout(() => {
      removeError(newError.id);
    }, 10 * 60 * 1000);

    // 同时添加通知
    addNotification({
      type: 'error',
      title: error.title,
      message: error.message,
      duration: 5000,
    });
  }, []);

  const removeError = useCallback((id: string) => {
    setErrors(prev => prev.filter(error => error.id !== id));
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notification-${++notificationIdCounter.current}`,
      timestamp: Date.now(),
      duration: notification.duration || 3000,
    };

    setNotifications(prev => [...prev, newNotification]);

    // 自动移除通知
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(newNotification.id);
      }, newNotification.duration);
    }
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <ErrorContext.Provider
      value={{
        errors,
        notifications,
        addError,
        removeError,
        clearErrors,
        addNotification,
        removeNotification,
        clearNotifications,
      }}
    >
      {children}
    </ErrorContext.Provider>
  );
};

// 使用错误处理的Hook
export const useError = () => {
  const context = useContext(ErrorContext);
  if (!context) {
    throw new Error('useError must be used within ErrorProvider');
  }
  return context;
};

// 预定义的错误处理器
export const errorHandlers = {
  network: (message: string, details?: string) => ({
    type: 'network' as const,
    title: '网络错误',
    message: message || '网络连接失败，请检查网络设置',
    details,
    actions: [
      {
        label: '重试',
        action: () => window.location.reload(),
        variant: 'primary' as const,
      },
    ],
  }),

  validation: (field: string, message: string) => ({
    type: 'validation' as const,
    title: '输入验证失败',
    message: `${field}: ${message}`,
    actions: [
      {
        label: '确定',
        action: () => {},
        variant: 'primary' as const,
      },
    ],
  }),

  permission: (action: string) => ({
    type: 'permission' as const,
    title: '权限不足',
    message: `您没有权限执行操作: ${action}`,
    actions: [
      {
        label: '联系管理员',
        action: () => {
          // 打开客服聊天或发送邮件
          window.open('mailto:support@jumengtech.com');
        },
        variant: 'secondary' as const,
      },
    ],
  }),

  system: (message: string, details?: string) => ({
    type: 'system' as const,
    title: '系统错误',
    message: message || '系统发生未知错误',
    details,
    actions: [
      {
        label: '刷新页面',
        action: () => window.location.reload(),
        variant: 'primary' as const,
      },
      {
        label: '查看详情',
        action: () => console.log('System error details:', details),
        variant: 'secondary' as const,
      },
    ],
  }),
};

// API错误处理工具
export const handleApiError = (error: any, context?: string) => {
  if (error.response) {
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return errorHandlers.validation('请求参数', data.message || '参数格式错误');
      case 401:
        return {
          type: 'permission' as const,
          title: '登录已过期',
          message: '请重新登录',
          actions: [
            {
              label: '去登录',
              action: () => window.location.href = '/login',
              variant: 'primary' as const,
            },
          ],
        };
      case 403:
        return errorHandlers.permission('访问该资源');
      case 500:
        return errorHandlers.system('服务器内部错误', data.message);
      default:
        return errorHandlers.network(data.message || '请求失败');
    }
  } else if (error.request) {
    return errorHandlers.network('无法连接到服务器');
  } else {
    return errorHandlers.system(error.message || '未知错误');
  }
};

// React错误边界组件
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType<{ error: Error }> },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // 这里可以发送错误报告到监控系统
    // reportError(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback;
      return <FallbackComponent error={this.state.error!} />;
    }

    return this.props.children;
  }
}

// 默认错误回退组件
const DefaultErrorFallback: React.FC<{ error: Error }> = ({ error }) => {
  const { addNotification } = useError();

  React.useEffect(() => {
    addNotification({
      type: 'error',
      title: '页面发生错误',
      message: error.message,
      duration: 0, // 不自动消失
    });
  }, [error, addNotification]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 text-center">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">页面发生错误</h2>
        <p className="text-gray-600 mb-6">{error.message}</p>
        <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            刷新页面
          </button>
          <button
            onClick={() => window.history.back()}
            className="w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors"
          >
            返回上一页
          </button>
        </div>
      </div>
    </div>
  );
};