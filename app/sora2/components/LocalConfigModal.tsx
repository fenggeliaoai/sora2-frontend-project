'use client';

import React, { useState, useEffect } from 'react';
import { getEffectiveApiConfigSync, setLocalApiConfig } from '../../../utils/localConfig';

interface ConfigData {
  baseUrl: string;
  timeout: number;
}

export default function LocalConfigModal({ 
  show, 
  onClose, 
  onSave 
}: { 
  show: boolean; 
  onClose: () => void; 
  onSave?: (config: ConfigData) => void;
}) {
  const [config, setConfig] = useState<ConfigData>({
    baseUrl: 'http://127.0.0.1:5000',
    timeout: 30000
  });
  const [testResult, setTestResult] = useState<string>('');

  useEffect(() => {
    if (show) {
      const currentConfig = getEffectiveApiConfigSync();
      setConfig(currentConfig);
      setTestResult('');
    }
  }, [show]);

  const testConnection = async () => {
    setTestResult('正在测试连接...');
    try {
      // 使用AbortController实现超时
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(`${config.baseUrl}/api/health`, {
        method: 'GET',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        setTestResult('✅ 连接成功');
      } else {
        setTestResult(`❌ 连接失败: ${response.status}`);
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        setTestResult('❌ 连接超时');
      } else {
        setTestResult(`❌ 连接失败: ${error.message}`);
      }
    }
  };

  const handleSave = () => {
    setLocalApiConfig(config);
    if (onSave) {
      onSave(config);
    }
    onClose();
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">本地API配置</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              API地址
            </label>
            <input
              type="text"
              value={config.baseUrl}
              onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="http://127.0.0.1:5000"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              超时时间 (毫秒)
            </label>
            <input
              type="number"
              value={config.timeout}
              onChange={(e) => setConfig({ ...config, timeout: parseInt(e.target.value) || 30000 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
              min="1000"
              max="120000"
            />
          </div>

          {testResult && (
            <div className={`p-3 rounded-lg text-sm ${testResult.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
              {testResult}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-6">
          <button
            onClick={testConnection}
            className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            测试连接
          </button>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-700 font-medium"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 font-medium"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}