'use client';

import React, { useState, useMemo } from 'react';

interface ConfigDataViewerProps {
  title: string;
  data: Record<string, any>;
  showSensitive?: boolean;
  className?: string;
}

const ConfigDataViewer: React.FC<ConfigDataViewerProps> = ({
  title,
  data,
  showSensitive = false,
  className = ''
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 过滤数据
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    
    const filtered: Record<string, any> = {};
    Object.entries(data).forEach(([key, value]) => {
      if (key.toLowerCase().includes(searchTerm.toLowerCase()) ||
          String(value).toLowerCase().includes(searchTerm.toLowerCase())) {
        filtered[key] = value;
      }
    });
    return filtered;
  }, [data, searchTerm]);

  // 判断是否为敏感字段
  const isSensitiveField = (key: string): boolean => {
    const sensitiveKeywords = ['password', 'key', 'secret', 'token', 'auth'];
    return sensitiveKeywords.some(keyword => 
      key.toLowerCase().includes(keyword)
    );
  };

  // 格式化显示值
  const formatValue = (key: string, value: any): string => {
    if (value === null || value === undefined) {
      return '未设置';
    }
    
    if (typeof value === 'boolean') {
      return value ? '是' : '否';
    }
    
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    
    const stringValue = String(value);
    
    // 对敏感字段进行脱敏处理
    if (!showSensitive && isSensitiveField(key) && stringValue.length > 6) {
      return stringValue.substring(0, 4) + '*'.repeat(stringValue.length - 6) + stringValue.substring(stringValue.length - 2);
    }
    
    return stringValue;
  };

  // 复制到剪贴板
  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  // 切换展开状态
  const toggleExpanded = (key: string) => {
    const newExpanded = new Set(expandedKeys);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedKeys(newExpanded);
  };

  // 获取值的类型样式
  const getValueTypeStyle = (value: any): string => {
    if (value === null || value === undefined) {
      return 'text-gray-400 italic';
    }
    if (typeof value === 'boolean') {
      return value ? 'text-green-600' : 'text-red-600';
    }
    if (typeof value === 'number') {
      return 'text-blue-600';
    }
    if (typeof value === 'object') {
      return 'text-purple-600';
    }
    return 'text-gray-900';
  };

  if (!data || Object.keys(data).length === 0) {
    return (
      <div className={`bg-gray-50 rounded-lg p-4 ${className}`}>
        <h4 className="font-medium text-gray-900 mb-2">{title}</h4>
        <p className="text-sm text-gray-500 italic">暂无配置数据</p>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-gray-200 rounded-lg ${className}`}>
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h4 className="font-medium text-gray-900">{title}</h4>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-500">
            {Object.keys(filteredData).length} 项配置
          </span>
          <button
            onClick={() => copyToClipboard(JSON.stringify(data, null, 2), 'all')}
            className="text-xs text-blue-600 hover:text-blue-800"
          >
            {copiedKey === 'all' ? '已复制!' : '复制全部'}
          </button>
        </div>
      </div>

      {/* 搜索框 */}
      {Object.keys(data).length > 5 && (
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input
              type="text"
              placeholder="搜索配置项..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      )}

      {/* 配置列表 */}
      <div className="max-h-64 overflow-y-auto">
        {Object.keys(filteredData).length === 0 ? (
          <div className="p-4 text-center">
            <p className="text-sm text-gray-500">未找到匹配的配置项</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {Object.entries(filteredData).map(([key, value]) => {
              const isExpanded = expandedKeys.has(key);
              const isObject = typeof value === 'object' && value !== null;
              const formattedValue = formatValue(key, value);
              const isSensitive = isSensitiveField(key);

              return (
                <div key={key} className="p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      {/* 键名 */}
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-mono text-sm font-medium text-gray-700">
                          {key}
                        </span>
                        {isSensitive && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-yellow-100 text-yellow-800">
                            <i className="ri-lock-line mr-1"></i>
                            敏感
                          </span>
                        )}
                        {isObject && (
                          <button
                            onClick={() => toggleExpanded(key)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <i className={`ri-arrow-${isExpanded ? 'down' : 'right'}-s-line`}></i>
                          </button>
                        )}
                      </div>

                      {/* 值 */}
                      <div className="mt-1">
                        {isObject && !isExpanded ? (
                          <span className="text-sm text-gray-500 italic">
                            {Array.isArray(value) ? `数组 (${value.length} 项)` : '对象 (点击展开)'}
                          </span>
                        ) : (
                          <pre className={`text-sm whitespace-pre-wrap break-all ${getValueTypeStyle(value)}`}>
                            {isExpanded ? JSON.stringify(value, null, 2) : formattedValue}
                          </pre>
                        )}
                      </div>
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex items-center space-x-1 ml-2">
                      <button
                        onClick={() => copyToClipboard(String(value), key)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                        title="复制值"
                      >
                        {copiedKey === key ? (
                          <i className="ri-check-line text-green-600"></i>
                        ) : (
                          <i className="ri-file-copy-line"></i>
                        )}
                      </button>
                      {typeof value === 'string' && value.startsWith('http') && (
                        <a
                          href={value}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-400 hover:text-gray-600 p-1"
                          title="打开链接"
                        >
                          <i className="ri-external-link-line"></i>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 底部信息 */}
      {searchTerm && (
        <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500 border-t">
          搜索"{searchTerm}"找到 {Object.keys(filteredData).length} 项结果
        </div>
      )}
    </div>
  );
};

export default ConfigDataViewer;