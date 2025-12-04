'use client';

import { useState, useEffect } from 'react';

interface ServiceStatus {
  name: string;
  displayName: string;
  status: 'loading' | 'success' | 'error';
  text: string;
}

export default function ServiceLoadingStatus() {
  const [services, setServices] = useState<ServiceStatus[]>([
    { name: 'api', displayName: 'API 服务', status: 'loading', text: '启动中...' },
    { name: 'tts', displayName: 'TTS 服务', status: 'loading', text: '启动中...' },
    { name: 'capcut', displayName: 'CapCut 服务', status: 'loading', text: '启动中...' },
    { name: 'matrix', displayName: 'Matrix 服务', status: 'loading', text: '启动中...' }
  ]);
  const [allReady, setAllReady] = useState(false);
  const [showComplete, setShowComplete] = useState(false);

  useEffect(() => {
    // 监听来自Electron主进程的服务状态更新
    const handleServiceStatus = (event: CustomEvent) => {
      const status = event.detail;
      console.log('收到服务状态:', status);

      setServices(prevServices => 
        prevServices.map(service => {
          const serviceKey = service.name + '-service';
          if (status[serviceKey]) {
            const serviceInfo = status[serviceKey];
            if (serviceInfo.status === 'running') {
              return { ...service, status: 'loading', text: '检查健康状态...' };
            } else if (serviceInfo.status === 'stopped') {
              return { ...service, status: 'error', text: '服务停止' };
            }
          }
          return service;
        })
      );
    };

    const handleServiceHealth = (event: CustomEvent) => {
      const healthStatus = event.detail;
      console.log('收到健康状态:', healthStatus);

      setServices(prevServices => 
        prevServices.map(service => {
          const serviceKey = service.name + '-service';
          if (healthStatus[serviceKey]) {
            const health = healthStatus[serviceKey];
            if (health === 'healthy') {
              return { ...service, status: 'success', text: '运行正常' };
            } else if (health === 'error') {
              return { ...service, status: 'error', text: '连接失败' };
            } else {
              return { ...service, status: 'loading', text: '检查中...' };
            }
          }
          return service;
        })
      );
    };

    const handleError = (event: CustomEvent) => {
      console.error('服务启动错误:', event.detail);
    };

    // 添加事件监听器
    window.addEventListener('backend-services-status', handleServiceStatus as EventListener);
    window.addEventListener('backend-services-health', handleServiceHealth as EventListener);
    window.addEventListener('backend-services-error', handleError as EventListener);

    return () => {
      window.removeEventListener('backend-services-status', handleServiceStatus as EventListener);
      window.removeEventListener('backend-services-health', handleServiceHealth as EventListener);
      window.removeEventListener('backend-services-error', handleError as EventListener);
    };
  }, []);

  // 检查是否所有服务都准备好了
  useEffect(() => {
    const allSuccess = services.every(service => service.status === 'success');
    if (allSuccess && !allReady) {
      setAllReady(true);
      // 显示完成状态2秒后
      setTimeout(() => {
        setShowComplete(true);
      }, 2000);
    }
  }, [services, allReady]);

  const completedCount = services.filter(s => s.status === 'success').length;
  const progressPercentage = (completedCount / services.length) * 100;

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* 渐变背景层 - 简化版本 */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        {/* 动态背景效果 */}
        <div className="absolute inset-0 bg-black/20"></div>
        {/* 装饰性渐变元素 */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
      </div>
      
      {/* 内容层 */}
      <div className="relative z-10 min-h-screen">
        {/* 页面头部 - 保持与登录页面一致 */}
        <div className="sticky top-0 z-20 bg-black/30 backdrop-blur-sm pb-16 pt-4">
          <div className="flex flex-col items-center justify-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <h1 className="text-4xl lg:text-6xl font-extrabold text-white drop-shadow-2xl">聚梦科技AI</h1>
              <div className="ml-6">
                <div className="bg-cyan-500 text-white text-2xl lg:text-3xl font-bold px-3 py-1.5 rounded-lg shadow-lg">
                  商业版
                </div>
              </div>
            </div>
            <p className="text-4xl lg:text-6xl text-white font-extrabold text-center drop-shadow-2xl">爆款口播视频自动生成智能体</p>
          </div>
          
          {/* 灰色浮动分隔线效果 */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-200 to-transparent h-8 lg:h-12 opacity-50 blur-sm"></div>
            <div className="border-b-2 border-gray-300 relative z-10"></div>
          </div>
        </div>
        
        <div className="pt-8 pb-16 px-4">
          <div className="max-w-md mx-auto">
            <div className="bg-black/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-8">
              {/* 服务加载头部 */}
              <div className="text-center mb-8">
                {!allReady ? (
                  <>
                    <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">系统启动中</h1>
                    <p className="text-gray-200">正在启动后端服务...</p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <i className="ri-check-line text-white text-3xl"></i>
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">启动完成</h1>
                    <p className="text-gray-200">准备进入系统...</p>
                  </>
                )}
              </div>

              {/* 服务状态列表 */}
              <div className="space-y-4 mb-6">
                {services.map((service) => (
                  <div key={service.name} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(service.status)}`}></div>
                      <span className="text-white font-medium text-sm">{service.displayName}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {service.status === 'loading' && (
                        <div className="w-4 h-4 border border-white/30 border-t-white rounded-full animate-spin"></div>
                      )}
                      {service.status === 'success' && (
                        <i className="ri-check-line text-green-400 text-lg"></i>
                      )}
                      {service.status === 'error' && (
                        <i className="ri-close-line text-red-400 text-lg"></i>
                      )}
                      <span className="text-gray-300 text-xs">{service.text}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 进度条 */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-gray-300 mb-2">
                  <span>启动进度</span>
                  <span>{completedCount}/{services.length}</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 to-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* 完成提示 */}
              {showComplete && (
                <div className="bg-green-50/20 border border-green-400/30 text-green-300 px-4 py-3 rounded-lg">
                  <div className="flex items-center justify-center">
                    <i className="ri-check-double-line mr-2"></i>
                    所有服务启动完成，准备进入应用...
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div> 
    </div>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'loading':
      return 'bg-cyan-500';
    case 'success':
      return 'bg-green-500';
    case 'error':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
}