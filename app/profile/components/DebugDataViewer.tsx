'use client';

import React, { useState, useMemo } from 'react';

interface DebugDataViewerProps {
  title?: string;
  data: any;
  defaultExpanded?: boolean;
  showOnlyInDev?: boolean;
  className?: string;
}

const DebugDataViewer: React.FC<DebugDataViewerProps> = ({
  title = '调试信息',
  data,
  defaultExpanded = false,
  showOnlyInDev = true,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<'json' | 'table'>('json');

  // 检查是否为开发环境
  const isDevelopment = process.env.NODE_ENV === 'development';

  // 格式化JSON数据
  const formatJsonData = (obj: any): string => {
    try {
      return JSON.stringify(obj, null, 2);
    } catch (error) {
      return `JSON格式化错误: ${error}`;
    }
  };

  // 获取数据统计信息
  const getDataStats = (obj: any) => {
    if (obj === null || obj === undefined) {
      return { type: 'null', size: 0, keys: 0 };
    }
    
    if (Array.isArray(obj)) {
      return {
        type: 'array',
        size: JSON.stringify(obj).length,
        keys: obj.length
      };
    }
    
    if (typeof obj === 'object') {
      return {
        type: 'object',
        size: JSON.stringify(obj).length,
        keys: Object.keys(obj).length
      };
    }
    
    return {
      type: typeof obj,
      size: String(obj).length,
      keys: 0
    };
  };

  // 复制到剪贴板
  const copyToClipboard = async () => {
    try {
      const textToCopy = typeof data === 'string' ? data : formatJsonData(data);
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  // 过滤JSON数据
  const filteredData = useMemo(() => {
    if (!searchTerm || typeof data !== 'object' || data === null) {
      return data;
    }

    const filterObject = (obj: any): any => {
      if (Array.isArray(obj)) {
        return obj.filter(item => {
          const itemStr = JSON.stringify(item).toLowerCase();
          return itemStr.includes(searchTerm.toLowerCase());
        });
      }

      if (typeof obj === 'object' && obj !== null) {
        const filtered: any = {};
        Object.entries(obj).forEach(([key, value]) => {
          const keyMatch = key.toLowerCase().includes(searchTerm.toLowerCase());
          const valueMatch = JSON.stringify(value).toLowerCase().includes(searchTerm.toLowerCase());
          
          if (keyMatch || valueMatch) {
            filtered[key] = value;
          }
        });
        return filtered;
      }

      return obj;
    };

    return filterObject(data);
  }, [data, searchTerm]);

  // 渲染表格格式
  const renderTableFormat = () => {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return (
        <div className="text-sm text-gray-500 italic p-4">
          表格格式仅支持对象类型数据
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                属性
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                值
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                类型
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {Object.entries(filteredData).map(([key, value]) => (
              <tr key={key} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-sm font-mono text-gray-900">
                  {key}
                </td>
                <td className="px-4 py-2 text-sm text-gray-900 max-w-xs">
                  <div className="truncate" title={String(value)}>
                    {typeof value === 'object' 
                      ? JSON.stringify(value)
                      : String(value)
                    }
                  </div>
                </td>
                <td className="px-4 py-2 text-sm text-gray-500">
                  {Array.isArray(value) ? 'array' : typeof value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // 高亮JSON语法
  const highlightJson = (jsonString: string) => {
    return jsonString
      .replace(/(".*?")\s*:/g, '<span class="text-blue-600">$1</span>:')
      .replace(/:\s*(".*?")/g, ': <span class="text-green-600">$1</span>')
      .replace(/:\s*(true|false)/g, ': <span class="text-purple-600">$1</span>')
      .replace(/:\s*(null)/g, ': <span class="text-gray-500">$1</span>')
      .replace(/:\s*(\d+(?:\.\d+)?)/g, ': <span class="text-orange-600">$1</span>');
  };

  const dataStats = getDataStats(data);

  // 如果设置了只在开发环境显示，且当前不是开发环境，则不渲染
  if (showOnlyInDev && !isDevelopment) {
    return null;
  }

  return (
    <div className={`border border-gray-200 rounded-lg bg-white ${className}`}>
      {/* 头部 */}
      <div 
        className="flex items-center justify-between p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-2">
          <i className={`ri-arrow-${isExpanded ? 'down' : 'right'}-s-line text-gray-400`}></i>
          <h4 className="font-medium text-gray-900">{title}</h4>
          {isDevelopment && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-yellow-100 text-yellow-800">
              <i className="ri-bug-line mr-1"></i>
              开发模式
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <span>类型: {dataStats.type}</span>
            <span>•</span>
            <span>大小: {dataStats.size}字符</span>
            {dataStats.keys > 0 && (
              <>
                <span>•</span>
                <span>{dataStats.keys}项</span>
              </>
            )}
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              copyToClipboard();
            }}
            className="text-gray-400 hover:text-gray-600 p-1"
            title="复制原始数据"
          >
            {copied ? (
              <i className="ri-check-line text-green-600"></i>
            ) : (
              <i className="ri-file-copy-line"></i>
            )}
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      {isExpanded && (
        <div className="p-4">
          {/* 控制栏 */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              {/* 搜索框 */}
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm"></i>
                <input
                  type="text"
                  placeholder="搜索数据..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              {/* 格式切换 */}
              <div className="flex items-center space-x-1 bg-gray-100 rounded p-1">
                <button
                  onClick={() => setSelectedFormat('json')}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    selectedFormat === 'json'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  JSON
                </button>
                <button
                  onClick={() => setSelectedFormat('table')}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    selectedFormat === 'table'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  表格
                </button>
              </div>
            </div>

            {/* 清空搜索 */}
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                清空搜索
              </button>
            )}
          </div>

          {/* 数据显示区域 */}
          <div className="bg-gray-50 rounded-lg overflow-hidden">
            {selectedFormat === 'json' ? (
              <pre className="p-4 text-sm font-mono text-gray-800 overflow-x-auto max-h-96 overflow-y-auto">
                <code 
                  dangerouslySetInnerHTML={{
                    __html: highlightJson(formatJsonData(filteredData))
                  }}
                />
              </pre>
            ) : (
              <div className="max-h-96 overflow-y-auto">
                {renderTableFormat()}
              </div>
            )}
          </div>

          {/* 搜索结果提示 */}
          {searchTerm && (
            <div className="mt-2 text-xs text-gray-500">
              {Object.keys(filteredData || {}).length === 0 
                ? `未找到包含"${searchTerm}"的数据`
                : `显示包含"${searchTerm}"的结果`
              }
            </div>
          )}

          {/* 底部信息 */}
          <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <div>
              原始数据大小: {JSON.stringify(data).length} 字符
            </div>
            <div className="flex items-center space-x-4">
              <span>更新时间: {new Date().toLocaleTimeString()}</span>
              <button
                onClick={() => {
                  console.log('调试数据:', data);
                }}
                className="text-blue-600 hover:text-blue-800"
              >
                输出到控制台
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DebugDataViewer;