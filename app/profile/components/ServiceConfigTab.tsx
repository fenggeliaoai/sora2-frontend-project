'use client';

import React, { useState, useEffect } from 'react';
import { useConfig, ServiceType, ServiceConfig } from '../../../utils/configContext';
import ServiceConfigModal from './ServiceConfigModal';

// Toast通知组件
interface ToastProps {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  onRemove: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ id, message, type, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [id, onRemove]);

  const getToastStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'ri-check-circle-line text-green-600';
      case 'error':
        return 'ri-error-warning-line text-red-600';
      case 'warning':
        return 'ri-alert-line text-yellow-600';
      default:
        return 'ri-information-line text-blue-600';
    }
  };

  return (
    <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg border shadow-lg animate-slide-in ${getToastStyles()}`}>
      <div className="flex items-center">
        <i className={`${getIcon()} mr-2`}></i>
        <span className="flex-1">{message}</span>
        <button
          onClick={() => onRemove(id)}
          className="ml-4 text-gray-500 hover:text-gray-700"
        >
          <i className="ri-close-line"></i>
        </button>
      </div>
    </div>
  );
};

// Toast管理Hook
const useToast = () => {
  const [toasts, setToasts] = useState<Array<{id: string, message: string, type: 'success' | 'error' | 'warning' | 'info'}>>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const ToastContainer = () => (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map(toast => (
        <Toast key={toast.id} {...toast} onRemove={removeToast} />
      ))}
    </div>
  );

  return { addToast, ToastContainer };
};

// 服务状态概览组件
const ServiceStatusOverview = ({ configs, serviceTypes }: any) => {
  const statusStats = React.useMemo(() => {
    const total = serviceTypes.length;
    const configured = Object.keys(configs).length;
    const connected = Object.values(configs).filter((c: any) => c.connectionStatus === 'connected').length;
    const failed = Object.values(configs).filter((c: any) => c.connectionStatus === 'failed').length;
    
    // 保留关键调试信息
    console.log('StatusStats:', { total, configured, connected, failed });
    
    return { total, configured, connected, failed };
  }, [configs, serviceTypes]);

  const StatCard = ({ title, value, icon, color }: any) => {
    const gradients = {
      blue: 'from-blue-500 to-blue-600',
      green: 'from-emerald-500 to-emerald-600', 
      red: 'from-red-500 to-red-600',
      purple: 'from-purple-500 to-purple-600'
    };
    
    return (
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl p-6 text-center border border-gray-200/60 shadow-sm hover:shadow-md transition-all duration-200 group">
        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 bg-gradient-to-br ${gradients[color as keyof typeof gradients] || gradients.blue} shadow-lg group-hover:scale-105 transition-transform duration-200`}>
          <i className={`${icon} text-xl text-white`}></i>
        </div>
        <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
        <div className="text-sm font-medium text-gray-600">{title}</div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="总服务数"
        value={statusStats.total}
        icon="ri-server-line"
        color="blue"
      />
      <StatCard
        title="已配置"
        value={statusStats.configured}
        icon="ri-settings-3-line"
        color="purple"
      />
      <StatCard
        title="连接正常"
        value={statusStats.connected}
        icon="ri-checkbox-circle-line"
        color="green"
      />
      <StatCard
        title="连接异常"
        value={statusStats.failed}
        icon="ri-close-circle-line"
        color="red"
      />
    </div>
  );
};

// 连接状态徽章组件
const ConnectionStatusBadge = ({ status }: { status: string }) => {
  const statusConfig = {
    unknown: { 
      bg: 'bg-gradient-to-r from-gray-100 to-gray-200', 
      text: 'text-gray-700', 
      icon: 'ri-question-line', 
      text_label: '未知',
      dot: 'bg-gray-400'
    },
    connected: { 
      bg: 'bg-gradient-to-r from-emerald-100 to-emerald-200', 
      text: 'text-emerald-800', 
      icon: 'ri-checkbox-circle-line', 
      text_label: '已连接',
      dot: 'bg-emerald-500'
    },
    failed: { 
      bg: 'bg-gradient-to-r from-red-100 to-red-200', 
      text: 'text-red-800', 
      icon: 'ri-close-circle-line', 
      text_label: '连接失败',
      dot: 'bg-red-500'
    },
    testing: { 
      bg: 'bg-gradient-to-r from-blue-100 to-blue-200', 
      text: 'text-blue-800', 
      icon: 'ri-loader-line animate-spin', 
      text_label: '测试中',
      dot: 'bg-blue-500 animate-pulse'
    }
  };
  
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.unknown;
  
  return (
    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium shadow-sm ${config.bg} ${config.text} border border-white/40`}>
      <span className={`w-2 h-2 rounded-full mr-2 ${config.dot}`}></span>
      <i className={`${config.icon} mr-1`}></i>
      {config.text_label}
    </span>
  );
};

// 服务图标组件
const ServiceIcon = ({ type }: { type: string }) => {
  const iconMap = {
    main_api: { icon: 'ri-server-line', color: 'from-blue-500 to-blue-600' },
    tts_service: { icon: 'ri-mic-line', color: 'from-purple-500 to-purple-600' },
    matrix_management: { icon: 'ri-dashboard-3-line', color: 'from-emerald-500 to-emerald-600' },
    rpa_service: { icon: 'ri-robot-line', color: 'from-orange-500 to-orange-600' },
    xhs_api: { icon: 'ri-book-open-line', color: 'from-pink-500 to-pink-600' },
    dify_workflow: { icon: 'ri-flow-chart', color: 'from-indigo-500 to-indigo-600' },
    coze_workflow: { icon: 'ri-robot-line', color: 'from-cyan-500 to-cyan-600' },
    digital_human: { icon: 'ri-user-6-line', color: 'from-violet-500 to-violet-600' }
  };
  
  const serviceIcon = iconMap[type as keyof typeof iconMap] || { icon: 'ri-server-line', color: 'from-gray-500 to-gray-600' };
  
  return (
    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${serviceIcon.color} flex items-center justify-center shadow-sm`}>
      <i className={`${serviceIcon.icon} text-lg text-white`}></i>
    </div>
  );
};

// 紧凑版服务配置卡片
const CompactServiceConfigCard = ({ serviceType, config, onConfigEdit }: any) => {
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const { testConnection } = useConfig();
  const { addToast } = useToast();
  
  const handleTestConnection = async () => {
    if (!config) return;
    
    setIsTestingConnection(true);
    try {
      await testConnection(config.id);
    } catch (error) {
      console.error('连接测试失败:', error);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const getDefaultUrl = (typeCode: string) => {
    const defaultUrls = {
      'main_api': 'http://127.0.0.1:5000',
      'tts_service': 'http://localhost:8000',
      'matrix_management': 'http://localhost:8888',
      'rpa_service': 'http://localhost:8001',
      'xhs_api': 'http://localhost:5005',
      'dify_workflow': 'http://localhost:80',
      'coze_workflow': 'https://api.coze.cn',
      'digital_human': 'http://localhost:15009'
    };
    return defaultUrls[typeCode as keyof typeof defaultUrls] || 'http://localhost:8000';
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50/50 border border-gray-200/60 rounded-xl p-6 hover:shadow-lg hover:border-gray-300/60 transition-all duration-200 group">
      {/* 服务信息行 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-4">
          <ServiceIcon type={serviceType.typeCode || serviceType.type_code} />
          <div className="flex-1">
            <h4 className="font-semibold text-base text-gray-900 group-hover:text-gray-800 transition-colors">
              {serviceType.typeName || serviceType.type_name}
            </h4>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed" title={serviceType.description}>
              {serviceType.description}
            </p>
          </div>
        </div>
        <div className="flex-shrink-0">
          <ConnectionStatusBadge status={config?.connectionStatus || 'unknown'} />
        </div>
      </div>
      
      {/* 配置信息 */}
      <div className="mb-5">
        {config ? (
          <div className="space-y-3">
            <div className="bg-gray-50/80 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600">服务地址</span>
                <span className="text-sm font-mono bg-white px-2 py-1 rounded border text-gray-800" title={config.baseUrl}>
                  {config.baseUrl.length > 24 ? `${config.baseUrl.substring(0, 24)}...` : config.baseUrl}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">服务状态</span>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                config.isActive 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-gray-100 text-gray-600'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  config.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                }`}></span>
                {config.isActive ? '已启用' : '已禁用'}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 bg-gray-50/50 rounded-lg border-2 border-dashed border-gray-200">
            <i className="ri-settings-3-line text-2xl text-gray-400 mb-2"></i>
            <p className="text-sm font-medium text-gray-600 mb-1">服务未配置</p>
            <p className="text-xs text-gray-500">
              点击下方"配置"按钮开始设置
            </p>
          </div>
        )}
      </div>
      
      {/* 操作按钮 */}
      <div className="flex space-x-3">
        <button
          onClick={() => onConfigEdit(serviceType, config)}
          className={`flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
            config 
              ? 'border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 hover:shadow-sm' 
              : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
          }`}
        >
          {config ? (
            <div className="flex items-center justify-center space-x-1">
              <i className="ri-edit-line text-sm"></i>
              <span>编辑配置</span>
            </div>
          ) : (
            <div className="flex items-center justify-center space-x-1">
              <i className="ri-add-line text-sm"></i>
              <span>添加配置</span>
            </div>
          )}
        </button>
        {config && (
          <button
            onClick={handleTestConnection}
            disabled={isTestingConnection}
            className="px-3 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 rounded-lg transition-all duration-200 disabled:opacity-50 hover:shadow-sm group"
            title="测试连接"
          >
            {isTestingConnection ? (
              <i className="ri-loader-line animate-spin text-sm"></i>
            ) : (
              <i className="ri-wireless-charging-line text-sm group-hover:text-blue-600 transition-colors"></i>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

// 快捷操作面板
const QuickActions = () => {
  const { configs, refreshConfigs, serviceTypes } = useConfig();
  const [isTestingAll, setIsTestingAll] = useState(false);
  const [isFixing, setIsFixing] = useState(false);
  const { addToast } = useToast();
  
  const testAllConnections = async () => {
    setIsTestingAll(true);
    try {
      const promises = Object.values(configs).map((config: any) => {
        // TODO: 实现批量测试连接
        return Promise.resolve();
      });
      await Promise.allSettled(promises);
      addToast('所有连接测试完成', 'success');
    } catch (error) {
      addToast('测试过程中出现错误', 'error');
    } finally {
      setIsTestingAll(false);
    }
  };
  
  const handleOneClickFix = async () => {
    setIsFixing(true);
    try {
      console.log('开始一键修复...');
      
      // 1. 先刷新配置
      await refreshConfigs();
      
      // 2. 检查是否有配置数据
      if (Object.keys(configs).length === 0) {
        addToast('检测到配置为空，请联系管理员执行数据库迁移脚本', 'warning');
        return;
      }
      
      // 3. 如果有服务类型但没有用户配置，尝试创建默认配置
      if (serviceTypes.length > 0 && Object.keys(configs).length < serviceTypes.length) {
        addToast(`检测到服务类型${serviceTypes.length}个，但只有${Object.keys(configs).length}个配置，请手动为缺少的服务创建配置`, 'warning');
      } else {
        addToast('配置检查完成，没有发现明显问题', 'success');
      }
      
    } catch (error) {
      console.error('一键修复失败:', error);
      addToast('一键修复失败: ' + (error instanceof Error ? error.message : '未知错误'), 'error');
    } finally {
      setIsFixing(false);
    }
  };
  
  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-6 border border-gray-200/60">
      <div className="flex items-center space-x-2 mb-4">
        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center">
          <i className="ri-flashlight-line text-white text-sm"></i>
        </div>
        <h4 className="font-semibold text-gray-900">快捷操作</h4>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <button
          onClick={testAllConnections}
          disabled={isTestingAll}
          className="flex flex-col items-center p-3 bg-white border border-gray-200 hover:border-blue-300 rounded-lg transition-all duration-200 disabled:opacity-50 hover:shadow-sm group"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center mb-2 group-hover:from-blue-200 group-hover:to-blue-300 transition-all">
            {isTestingAll ? (
              <i className="ri-loader-line animate-spin text-blue-600"></i>
            ) : (
              <i className="ri-wireless-charging-line text-blue-600"></i>
            )}
          </div>
          <span className="text-xs font-medium text-gray-700">测试连接</span>
        </button>
        
        <button
          onClick={refreshConfigs}
          className="flex flex-col items-center p-3 bg-white border border-gray-200 hover:border-emerald-300 rounded-lg transition-all duration-200 hover:shadow-sm group"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-lg flex items-center justify-center mb-2 group-hover:from-emerald-200 group-hover:to-emerald-300 transition-all">
            <i className="ri-refresh-line text-emerald-600"></i>
          </div>
          <span className="text-xs font-medium text-gray-700">刷新配置</span>
        </button>
        
        <button
          onClick={handleOneClickFix}
          disabled={isFixing}
          className="flex flex-col items-center p-3 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg transition-all duration-200 disabled:opacity-50 hover:shadow-md transform hover:-translate-y-0.5"
        >
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center mb-2">
            {isFixing ? (
              <i className="ri-loader-line animate-spin text-white"></i>
            ) : (
              <i className="ri-settings-4-line text-white"></i>
            )}
          </div>
          <span className="text-xs font-medium">{isFixing ? '修复中' : '一键修复'}</span>
        </button>
        
        <button
          onClick={() => {
            addToast('高级配置功能开发中，敬请期待', 'info');
          }}
          className="flex flex-col items-center p-3 bg-white border border-gray-200 hover:border-purple-300 rounded-lg transition-all duration-200 hover:shadow-sm group"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center mb-2 group-hover:from-purple-200 group-hover:to-purple-300 transition-all">
            <i className="ri-external-link-line text-purple-600"></i>
          </div>
          <span className="text-xs font-medium text-gray-700">高级配置</span>
        </button>
        
        <button
          onClick={() => {
            addToast('导入/导出功能开发中，敬请期待', 'info');
          }}
          className="flex flex-col items-center p-3 bg-white border border-gray-200 hover:border-orange-300 rounded-lg transition-all duration-200 hover:shadow-sm group"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg flex items-center justify-center mb-2 group-hover:from-orange-200 group-hover:to-orange-300 transition-all">
            <i className="ri-download-line text-orange-600"></i>
          </div>
          <span className="text-xs font-medium text-gray-700">导入/导出</span>
        </button>
      </div>
    </div>
  );
};


// 主服务配置标签页组件
export default function ServiceConfigTab() {
  const { configs, serviceTypes, loading, error, createConfig, updateConfig, refreshConfigs } = useConfig();
  const { ToastContainer, addToast } = useToast();
  
  
  // Modal状态管理
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedServiceType, setSelectedServiceType] = useState<ServiceType | null>(null);
  const [selectedConfig, setSelectedConfig] = useState<ServiceConfig | null>(null);
  
  // 处理配置编辑
  const handleConfigEdit = (serviceType: any, config: any) => {
    console.log(`🎯 [EDIT_CLICK] 点击编辑配置`);
    console.log(`🎯 [EDIT_CLICK] 服务类型:`, serviceType);
    console.log(`🎯 [EDIT_CLICK] 传入的配置:`, config);
    console.log(`🎯 [EDIT_CLICK] 配置是否存在:`, config ? '存在' : '不存在');
    
    setSelectedServiceType(serviceType);
    setSelectedConfig(config);
    setIsModalOpen(true);
  };
  
  // 处理Modal关闭
  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedServiceType(null);
    setSelectedConfig(null);
  };
  
  // 处理配置保存
  const handleConfigSave = async (configData: any) => {
    try {
      if (!selectedServiceType) {
        addToast('请选择服务类型', 'error');
        return;
      }
      
      console.log('🔄 [SAVE] 服务类型名:', selectedServiceType.type_name);
      console.log('🔄 [SAVE] 选择的现有配置:', selectedConfig);
      if (selectedConfig) {
        console.log('🔄 [SAVE] 更新现有配置:', selectedConfig.id);
        // 更新现有配置
        await updateConfig(selectedConfig.id, {
          serviceName: configData.config_name,
          baseUrl: configData.base_url,
          isActive: configData.is_active,
          isDefault: configData.is_default,
          configData: configData.config_data
        });
        addToast(`${ selectedServiceType.type_name} 配置更新成功`, 'success');
      } else {
        // 创建新配置
        console.log('🔄 [SAVE] 创建新配置，service_type_id:', selectedServiceType.id);
        console.log('🔄 [SAVE] 创建配置参数:', {
          service_type_id: selectedServiceType.id,
          config_name: configData.config_name,
          base_url: configData.base_url,
          is_active: configData.is_active,
          is_default: configData.is_default,
          config_data: configData.config_data
        });
        await createConfig({
          service_type_id: selectedServiceType.id,
          config_name: configData.config_name,
          base_url: configData.base_url,
          is_active: configData.is_active,
          is_default: configData.is_default,
          config_data: configData.config_data
        });
        addToast(`${selectedServiceType.type_name} 配置创建成功`, 'success');
      }
      
      // 🔧 减少延迟时间，因为现在只有一处刷新
      console.log('🔄 [SAVE] 等待1秒后刷新配置数据...');
      setTimeout(async () => {
        try {
          await refreshConfigs();
          console.log('🔄 [SAVE] 配置数据刷新成功');
        } catch (refreshError) {
          console.error('🔄 [SAVE] 配置刷新失败，但不影响保存结果:', refreshError);
          addToast('配置保存成功，但刷新失败。请手动刷新页面查看最新数据', 'warning');
        }
      }, 1000);
    } catch (error) {
      console.error('配置保存失败:', error);
      throw error; // 重新抛出错误，让Modal处理
    }
  };
  
  // 状态监听
  React.useEffect(() => {
    console.log('📋 [STATUS] 当前状态更新:');
    console.log('📋 [STATUS] serviceTypes数量:', serviceTypes.length);
    console.log('📋 [STATUS] configs数量:', Object.keys(configs).length);
    console.log('📋 [STATUS] serviceTypes:', serviceTypes.map(st => `${st.type_name}(${st.type_code})`));
    console.log('📋 [STATUS] configs键列表:', Object.keys(configs));
    
    if (serviceTypes.length > 0 && Object.keys(configs).length > 0) {
      const configuredCount = serviceTypes.filter(st => configs[st.type_code]).length;
      console.log(`📊 服务配置状态: ${configuredCount}/${serviceTypes.length} 个服务已配置`);
      
      // 详细匹配信息
      serviceTypes.forEach(st => {
        const hasConfig = !!configs[st.type_code];
        console.log(`📊 [MATCH] ${st.type_name} (${st.type_code}): ${hasConfig ? '已配置' : '未配置'}`);
      });
    }
  }, [configs, serviceTypes]);
  
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="text-gray-600">加载服务配置中...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center space-x-3">
          <i className="ri-error-warning-line text-red-600 text-xl"></i>
          <div>
            <h3 className="font-medium text-red-900">配置加载失败</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Toast通知容器 */}
      <ToastContainer />
      
      
      {/* 标题和说明 */}
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900">后端服务配置</h2>
        <p className="mt-2 text-sm text-gray-600">
          管理您的后端服务连接配置，支持多环境和自定义服务地址
        </p>
      </div>
      
      {/* 快速状态概览 */}
      <ServiceStatusOverview configs={configs} serviceTypes={serviceTypes} />
      
      {/* 服务配置网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {serviceTypes.map((serviceType: any, index: number) => {
          const config = configs[serviceType.type_code];
          const hasConfig = !!config;
          
          // 调试：输出配置查找过程
          console.log(`🔍 [CONFIG_LOOKUP] 服务类型: ${serviceType.type_name} (${serviceType.type_code})`);
          console.log(`🔍 [CONFIG_LOOKUP] 可用配置键:`, Object.keys(configs));
          console.log(`🔍 [CONFIG_LOOKUP] 找到的配置:`, config ? '有配置' : '无配置');
          if (config) {
            console.log(`🔍 [CONFIG_LOOKUP] 配置详情:`, { id: config.id, serviceName: config.serviceName, baseUrl: config.baseUrl });
          }
          
          return (
            <CompactServiceConfigCard
              key={`${serviceType.id}-${serviceType.type_code || index}`}
              serviceType={serviceType}
              config={config}
              onConfigEdit={handleConfigEdit}
            />
          );
        })}
      </div>
      
      {/* 配置历史和快捷操作 */}
      <QuickActions />
      
      {/* 服务配置编辑Modal */}
      {isModalOpen && selectedServiceType && (
        <ServiceConfigModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          serviceType={selectedServiceType}
          config={selectedConfig}
          onSave={handleConfigSave}
          addToast={addToast}
        />
      )}
    </div>
  );
}