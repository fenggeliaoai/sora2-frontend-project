'use client';

import React from 'react';
import { useConfig } from '../../../utils/configContext';

export default function ConfigDebugInfo() {
  const { configs, serviceTypes, loading, error } = useConfig();

  if (loading) {
    return <div className="p-4 bg-yellow-100 rounded">加载中...</div>;
  }

  if (error) {
    return <div className="p-4 bg-red-100 rounded text-red-700">错误: {error}</div>;
  }

  return (
    <div className="p-4 bg-gray-100 rounded mb-4">
      <h3 className="text-lg font-bold mb-2">配置调试信息</h3>
      
      <div className="mb-4">
        <h4 className="font-semibold">Configs 对象:</h4>
        <pre className="bg-white p-2 rounded text-xs overflow-auto max-h-40">
          {JSON.stringify(configs, null, 2)}
        </pre>
        <p>配置键: {Object.keys(configs).join(', ')}</p>
      </div>
      
      <div className="mb-4">
        <h4 className="font-semibold">Service Types:</h4>
        <pre className="bg-white p-2 rounded text-xs overflow-auto max-h-40">
          {JSON.stringify(serviceTypes, null, 2)}
        </pre>
        <p>服务类型代码: {serviceTypes.map(st => st.type_code).join(', ')}</p>
      </div>
      
      <div>
        <h4 className="font-semibold">匹配情况:</h4>
        {serviceTypes.map(serviceType => {
          const config = configs[serviceType.type_code];
          return (
            <div key={serviceType.type_code} className="mb-2 p-2 bg-white rounded">
              <strong>{serviceType.type_code}</strong> ({serviceType.type_name}):
              <span className={config ? 'text-green-600 ml-2' : 'text-red-600 ml-2'}>
                {config ? '✓ 有配置' : '✗ 无配置'}
              </span>
              {config && (
                <div className="text-xs text-gray-600 mt-1">
                  配置名: {config.serviceName}, URL: {config.baseUrl}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}