'use client';

import React, { useState } from 'react';

interface ConnectionStatusDetailProps {
  config: {
    id?: string;
    connectionStatus?: string;
    lastTestAt?: string;
    lastTestResult?: string | object;
    baseUrl?: string;
    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string;
  };
  onTestConnection?: () => void;
  isTestingConnection?: boolean;
  className?: string;
}

const ConnectionStatusDetail: React.FC<ConnectionStatusDetailProps> = ({
  config,
  onTestConnection,
  isTestingConnection = false,
  className = ''
}) => {
  const [showTestResult, setShowTestResult] = useState(false);

  // 格式化时间显示
  const formatTime = (timeString?: string): string => {
    if (!timeString) return '从未测试';
    
    try {
      const date = new Date(timeString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) {
        return '刚刚';
      } else if (diffMins < 60) {
        return `${diffMins}分钟前`;
      } else if (diffHours < 24) {
        return `${diffHours}小时前`;
      } else if (diffDays < 7) {
        return `${diffDays}天前`;
      } else {
        return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
      }
    } catch {
      return '时间格式错误';
    }
  };

  // 解析测试结果
  const parseTestResult = () => {
    if (!config.lastTestResult) return null;
    
    try {
      if (typeof config.lastTestResult === 'string') {
        return JSON.parse(config.lastTestResult);
      }
      return config.lastTestResult;
    } catch {
      return { message: String(config.lastTestResult) };
    }
  };

  // 获取连接状态配置
  const getStatusConfig = (status?: string) => {
    switch (status) {
      case 'connected':
        return {
          color: 'green',
          icon: 'ri-checkbox-circle-line',
          text: '连接正常',
          bgColor: 'bg-green-50',
          textColor: 'text-green-800',
          iconColor: 'text-green-600'
        };
      case 'failed':
        return {
          color: 'red',
          icon: 'ri-close-circle-line',
          text: '连接失败',
          bgColor: 'bg-red-50',
          textColor: 'text-red-800',
          iconColor: 'text-red-600'
        };
      case 'testing':
        return {
          color: 'blue',
          icon: 'ri-loader-line animate-spin',
          text: '测试中',
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-800',
          iconColor: 'text-blue-600'
        };
      default:
        return {
          color: 'gray',
          icon: 'ri-question-line',
          text: '状态未知',
          bgColor: 'bg-gray-50',
          textColor: 'text-gray-800',
          iconColor: 'text-gray-600'
        };
    }
  };

  // 获取健康评分
  const getHealthScore = (): { score: number; level: string; color: string } => {
    if (!config.connectionStatus || config.connectionStatus === 'unknown') {
      return { score: 0, level: '未知', color: 'gray' };
    }
    
    if (config.connectionStatus === 'failed') {
      return { score: 25, level: '故障', color: 'red' };
    }
    
    if (config.connectionStatus === 'connected') {
      const testResult = parseTestResult();
      const responseTime = testResult?.response_time || 0;
      
      if (responseTime < 500) {
        return { score: 95, level: '优秀', color: 'green' };
      } else if (responseTime < 1000) {
        return { score: 80, level: '良好', color: 'blue' };
      } else if (responseTime < 2000) {
        return { score: 60, level: '一般', color: 'yellow' };
      } else {
        return { score: 40, level: '较慢', color: 'orange' };
      }
    }
    
    return { score: 50, level: '未知', color: 'gray' };
  };

  const statusConfig = getStatusConfig(config.connectionStatus);
  const testResult = parseTestResult();
  const healthScore = getHealthScore();

  return (
    <div className={`bg-white border border-gray-200 rounded-lg ${className}`}>
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h4 className="font-medium text-gray-900">连接状态</h4>
        {onTestConnection && (
          <button
            onClick={onTestConnection}
            disabled={isTestingConnection}
            className="flex items-center px-3 py-1 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors disabled:opacity-50"
          >
            {isTestingConnection ? (
              <>
                <i className="ri-loader-line animate-spin mr-1"></i>
                测试中
              </>
            ) : (
              <>
                <i className="ri-wireless-charging-line mr-1"></i>
                重新测试
              </>
            )}
          </button>
        )}
      </div>

      <div className="p-4 space-y-4">
        {/* 当前状态 */}
        <div className={`${statusConfig.bgColor} rounded-lg p-3`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <i className={`${statusConfig.icon} ${statusConfig.iconColor}`}></i>
              <span className={`font-medium ${statusConfig.textColor}`}>
                {statusConfig.text}
              </span>
            </div>
            {config.isActive !== undefined && (
              <span className={`text-xs px-2 py-1 rounded ${
                config.isActive 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-gray-100 text-gray-700'
              }`}>
                {config.isActive ? '已启用' : '已禁用'}
              </span>
            )}
          </div>
        </div>

        {/* 健康评分 */}
        <div className="flex items-center justify-between py-2">
          <span className="text-sm text-gray-600">健康评分</span>
          <div className="flex items-center space-x-2">
            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-${healthScore.color}-500 transition-all duration-300`}
                style={{ width: `${healthScore.score}%` }}
              ></div>
            </div>
            <span className={`text-sm font-medium text-${healthScore.color}-600`}>
              {healthScore.score}/100
            </span>
            <span className={`text-xs px-1.5 py-0.5 rounded bg-${healthScore.color}-100 text-${healthScore.color}-700`}>
              {healthScore.level}
            </span>
          </div>
        </div>

        {/* 详细信息 */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">最后测试</span>
            <p className="font-medium text-gray-900 mt-1">
              {formatTime(config.lastTestAt)}
            </p>
          </div>
          <div>
            <span className="text-gray-600">响应时间</span>
            <p className="font-medium text-gray-900 mt-1">
              {testResult?.response_time ? `${testResult.response_time}ms` : '未知'}
            </p>
          </div>
          <div>
            <span className="text-gray-600">服务地址</span>
            <p className="font-medium text-gray-900 mt-1 truncate" title={config.baseUrl}>
              {config.baseUrl || '未设置'}
            </p>
          </div>
          <div>
            <span className="text-gray-600">配置时间</span>
            <p className="font-medium text-gray-900 mt-1">
              {formatTime(config.createdAt)}
            </p>
          </div>
        </div>

        {/* 测试结果详情 */}
        {testResult && (
          <div className="border-t border-gray-200 pt-4">
            <button
              onClick={() => setShowTestResult(!showTestResult)}
              className="flex items-center justify-between w-full text-left text-sm"
            >
              <span className="font-medium text-gray-900">测试结果详情</span>
              <i className={`ri-arrow-${showTestResult ? 'up' : 'down'}-s-line text-gray-400`}></i>
            </button>
            
            {showTestResult && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <div className="space-y-2 text-sm">
                  {testResult.message && (
                    <div>
                      <span className="text-gray-600">消息:</span>
                      <p className="text-gray-900 mt-1">{testResult.message}</p>
                    </div>
                  )}
                  {testResult.status && (
                    <div>
                      <span className="text-gray-600">状态:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${
                        testResult.status === 'connected' 
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {testResult.status}
                      </span>
                    </div>
                  )}
                  {testResult.tested_at && (
                    <div>
                      <span className="text-gray-600">测试时间:</span>
                      <p className="text-gray-900 mt-1">{new Date(testResult.tested_at).toLocaleString('zh-CN')}</p>
                    </div>
                  )}
                  {testResult.response_time && (
                    <div>
                      <span className="text-gray-600">响应时间:</span>
                      <span className={`ml-2 font-mono ${
                        testResult.response_time < 500 ? 'text-green-600' :
                        testResult.response_time < 1000 ? 'text-blue-600' :
                        testResult.response_time < 2000 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {testResult.response_time}ms
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 连接历史（占位符） */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-900">连接历史</span>
            <span className="text-gray-500">最近7天</span>
          </div>
          <div className="mt-2 flex items-center space-x-1">
            {[...Array(7)].map((_, i) => {
              const isConnected = Math.random() > 0.2; // 模拟数据
              return (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-sm ${
                    isConnected ? 'bg-green-400' : 'bg-red-300'
                  }`}
                  title={`${7-i}天前: ${isConnected ? '连接正常' : '连接失败'}`}
                ></div>
              );
            })}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            绿色表示连接成功，红色表示连接失败
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConnectionStatusDetail;