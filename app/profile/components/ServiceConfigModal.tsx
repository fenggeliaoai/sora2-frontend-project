'use client';

import React, { useState, useEffect } from 'react';
import { ServiceConfig, ServiceType } from '../../../utils/configContext';
import ConfigDataViewer from './ConfigDataViewer';
import ConnectionStatusDetail from './ConnectionStatusDetail';
import DebugDataViewer from './DebugDataViewer';

interface ServiceConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType: ServiceType;
  config?: ServiceConfig | null;
  onSave: (configData: any) => Promise<void>;
  addToast: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

interface FormData {
  config_name: string;
  base_url: string;
  is_active: boolean;
  is_default: boolean;
  config_data: Record<string, string | number | boolean>;
  encrypted_data: Record<string, string>;
}

interface ConfigField {
  key: string;
  label: string;
  type: 'text' | 'password' | 'url' | 'number' | 'select' | 'switch';
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  description?: string;
  encrypted?: boolean;
}

const ServiceConfigModal: React.FC<ServiceConfigModalProps> = ({
  isOpen,
  onClose,
  serviceType,
  config,
  onSave,
  addToast
}) => {
  const [formData, setFormData] = useState<FormData>({
    config_name: '',
    base_url: '',
    is_active: true,
    is_default: false,
    config_data: {},
    encrypted_data: {}
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [configDataJson, setConfigDataJson] = useState('');
  const [encryptedDataJson, setEncryptedDataJson] = useState('');
  const [jsonErrors, setJsonErrors] = useState<{ config_data?: string; encrypted_data?: string }>({});
  
  
  // 根据服务类型数据库定义获取特定配置字段
  const getServiceSpecificFields = (serviceType: ServiceType, existingConfigData?: Record<string, any>): ConfigField[] => {
    const fields: ConfigField[] = [];
    
    // 通用基础字段（适用于所有服务类型）
    const commonFields: ConfigField[] = [
      {
        key: 'timeout',
        label: '超时时间(秒)',
        type: 'number',
        required: false,
        placeholder: '30',
        description: 'API请求超时时间，默认30秒',
        encrypted: false
      }
    ];
    
    // 服务类型特化配置模板
    const serviceTemplates: Record<string, ConfigField[]> = {
      'dify_workflow': [
        {
          key: 'bearer_token',
          label: 'Bearer Token',
          type: 'password',
          required: true,
          placeholder: '请输入Bearer Token (如: app-xxxxx)',
          description: 'Dify工作流认证令牌',
          encrypted: true
        },
        {
          key: 'api_path',
          label: 'API路径',
          type: 'text',
          required: false,
          placeholder: '/v1/workflows/run',
          description: '工作流执行API路径',
          encrypted: false
        },
        {
          key: 'chat_endpoint',
          label: '聊天端点',
          type: 'text',
          required: false,
          placeholder: '/v1/chat-messages',
          description: '聊天消息API端点',
          encrypted: false
        },
        ...commonFields
      ],
      
      'coze_workflow': [
        ...commonFields
      ],
      
      'digital_human_synthesis': [
        {
          key: 'bearer_token',
          label: 'Bearer Token',
          type: 'password',
          required: true,
          placeholder: '请输入Bearer Token (如: app-xxxxx)',
          description: '数字人合成服务的认证令牌',
          encrypted: true
        },
        {
          key: 'audio_upload_bearer_token',
          label: '音频上传Token',
          type: 'password',
          required: false,
          placeholder: '请输入音频上传Token',
          description: '音频文件上传专用令牌',
          encrypted: true
        },
        {
          key: 'workflow_execute_endpoint',
          label: '工作流执行端点',
          type: 'text',
          required: false,
          placeholder: '/v1/workflows/run',
          description: '数字人合成工作流执行端点',
          encrypted: false
        },
        {
          key: 'audio_upload_endpoint',
          label: '音频上传端点',
          type: 'text',
          required: false,
          placeholder: '/v1/files/upload',
          description: '音频文件上传端点',
          encrypted: false
        },
        {
          key: 'retry_count',
          label: '重试次数',
          type: 'number',
          required: false,
          placeholder: '3',
          description: '请求失败时的重试次数',
          encrypted: false
        },
        ...commonFields
      ],
      
      'main_api': [
        {
          key: 'api_key',
          label: 'API密钥',
          type: 'password',
          required: false,
          placeholder: '请输入API密钥',
          description: '主API服务认证密钥',
          encrypted: true
        },
        ...commonFields
      ]
    };
    
    // 检查是否有匹配的服务模板 - 优化匹配逻辑
    const templateKey = Object.keys(serviceTemplates).find(key => {
      const serviceTypeCode = serviceType.type_code?.toLowerCase();
      const serviceTypeName = serviceType.type_name?.toLowerCase();
      const templateKeyStr = key.toLowerCase();
      
      // 精确匹配type_code
      if (serviceTypeCode === templateKeyStr) {
        return true;
      }
      
      // 模糊匹配type_name包含模板关键词
      const templateKeywords = templateKeyStr.replace('_', ' ');
      if (serviceTypeName?.includes(templateKeywords)) {
        return true;
      }
      
      return false;
    });
    
    if (templateKey) {
      console.log(`🔧 [TEMPLATE] 使用${templateKey}服务模板`);
      fields.push(...serviceTemplates[templateKey]);
    } else {
      // 通用配置：基于服务名称智能推断
      console.log('🔧 [GENERIC] 使用通用配置模板');
      
      const isWorkflowService = serviceType.type_name?.includes('工作流') || 
                               serviceType.type_name?.includes('AI') ||
                               serviceType.type_name?.toLowerCase().includes('workflow');
      
      if (isWorkflowService) {
        fields.push(
          {
            key: 'api_key',
            label: 'API密钥',
            type: 'password',
            required: false,
            placeholder: '请输入API密钥',
            description: '服务API认证密钥',
            encrypted: true
          },
          {
            key: 'workflow_id',
            label: '工作流ID',
            type: 'text',
            required: false,
            placeholder: '请输入工作流ID',
            description: '工作流标识ID',
            encrypted: false
          },
          {
            key: 'api_path',
            label: 'API路径',
            type: 'text',
            required: false,
            placeholder: '/v1/workflows/run',
            description: 'API请求路径',
            encrypted: false
          }
        );
      }
      
      fields.push(...commonFields);
    }
    
    // 编辑模式：添加现有配置中但模板中没有的字段
    if (config?.configData) {
      const existingKeys = new Set(fields.map(f => f.key));
      
      Object.entries(config.configData).forEach(([key, value]) => {
        if (!existingKeys.has(key) && key !== 'base_url') {
          const classification = classifyField(key, value);
          fields.push({
            key,
            label: getFieldLabel(key),
            type: getFieldType(classification.type, classification.encrypted, key),
            required: false,
            placeholder: getFieldPlaceholder(key, classification.type),
            description: `配置字段：${key}`,
            encrypted: classification.encrypted
          });
        }
      });
    }
    
    return fields;
  };

  // 智能字段分类：根据字段名和值推断类型和加密性
  const classifyField = (key: string, value: any): { type: string; encrypted: boolean } => {
    const keyLower = key.toLowerCase();
    
    // 敏感字段自动识别为加密
    if (keyLower.includes('token') || keyLower.includes('key') || keyLower.includes('secret') || keyLower.includes('password') || keyLower.includes('auth')) {
      return { type: 'text', encrypted: true };
    }
    
    // URL类型识别
    if (keyLower.includes('url') || keyLower.includes('endpoint') || keyLower.includes('uri') || keyLower.includes('endpoint')) {
      return { type: 'url', encrypted: false };
    }
    
    // 数值类型识别
    if (keyLower.includes('timeout') || keyLower.includes('count') || keyLower.includes('size') || keyLower.includes('port') || typeof value === 'number') {
      return { type: 'number', encrypted: false };
    }
    
    // 布尔类型识别
    if (keyLower.includes('enable') || keyLower.includes('active') || keyLower.includes('default') || typeof value === 'boolean') {
      return { type: 'boolean', encrypted: false };
    }
    
    return { type: 'text', encrypted: false };
  };
  
  // 辅助函数：根据字段键名生成标签
  const getFieldLabel = (key: string): string => {
    const labelMap: Record<string, string> = {
      'api_key': 'API密钥',
      'bearer_token': 'Bearer Token',
      'chat_bearer_token': '聊天Bearer Token',
      'audio_upload_bearer_token': '音频上传Token',
      'workflow_execute_endpoint': '工作流执行端点',
      'audio_upload_endpoint': '音频上传端点',
      'workflow_id': '工作流ID',
      'api_path': 'API路径',
      'chat_endpoint': '聊天端点',
      'timeout': '超时时间(秒)',
      'retry_count': '重试次数',
      'max_file_size': '最大文件大小',
      'app_id': 'App ID',
      'app_secret': 'App Secret',
      'username': '用户名',
      'password': '密码',
      'voice_model': '语音模型',
      'model_type': '模型类型',
      'resolution': '分辨率',
      'browser_type': '浏览器类型',
      'headless': '无头模式'
    };
    
    return labelMap[key] || key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  // 辅助函数：根据字段类型和加密标识确定输入类型
  const getFieldType = (type: string, encrypted?: boolean, key?: string): 'text' | 'password' | 'url' | 'number' | 'select' | 'switch' => {
    if (encrypted || type === 'password') return 'password';
    
    // 自动识别敏感字段为密码类型
    if (key && (key.includes('token') || key.includes('key') || key.includes('secret') || key.includes('password'))) {
      return 'password';
    }
    
    if (type === 'url') return 'url';
    if (type === 'number') return 'number';
    if (type === 'boolean') return 'switch';
    if (type === 'select') return 'select';
    return 'text';
  };

  // 辅助函数：生成字段占位符
  const getFieldPlaceholder = (key: string, type: string): string => {
    const placeholderMap: Record<string, string> = {
      'api_key': '请输入API密钥',
      'bearer_token': '请输入Bearer Token (如: app-xxxxx)',
      'chat_bearer_token': '请输入聊天Bearer Token (如: app-xxxxx)',
      'audio_upload_bearer_token': '请输入音频上传Token (如: app-xxxxx)',
      'workflow_execute_endpoint': '/v1/workflows/run',
      'audio_upload_endpoint': '/v1/files/upload',
      'workflow_id': '请输入工作流ID',
      'api_path': '请输入API路径 (如: /v1/workflows/run)',
      'chat_endpoint': '/v1/chat-messages',
      'timeout': '30',
      'retry_count': '3',
      'max_file_size': '10MB',
      'app_id': '请输入App ID',
      'app_secret': '请输入App Secret',
      'username': '请输入用户名',
      'password': '请输入密码'
    };
    
    if (placeholderMap[key]) return placeholderMap[key];
    if (type === 'number') return '请输入数字';
    if (type === 'url') return 'https://example.com';
    return `请输入${getFieldLabel(key)}`;
  };


  // 初始化表单数据
  useEffect(() => {
    if (isOpen) {
      // 🔧 [EDIT FIX] 统一处理：确保编辑和新建都基于完整字段定义
      const specificFields = getServiceSpecificFields(serviceType, config?.configData);
      console.log('🔧 [INIT] 表单初始化 - 字段定义:', specificFields);
      
      if (config) {
        // 编辑现有配置 - 基于字段定义回填数据
        console.log('🔧 [EDIT] 正在编辑配置，原始数据:', config);
        console.log('🔧 [EDIT] config.baseUrl值:', config.baseUrl);
        console.log('🔧 [EDIT] config.serviceName值:', config.serviceName);
        
        // 基于字段定义创建完整的config_data和encrypted_data，并回填现有值
        const completeConfigData: Record<string, any> = {};
        const completeEncryptedData: Record<string, string> = {};
        
        specificFields.forEach(field => {
          // 从现有配置中获取值，优先从configData，其次从decryptedData
          const existingValue = config.configData?.[field.key] || config.decryptedData?.[field.key];
          
          if (existingValue !== undefined) {
            if (field.encrypted) {
              completeEncryptedData[field.key] = String(existingValue);
            } else {
              completeConfigData[field.key] = existingValue;
            }
          } else if (field.key === 'timeout') {
            completeConfigData[field.key] = 30;
          } else if (field.key === 'api_path') {
            completeConfigData[field.key] = '/v1/workflows/run';
          } else if (field.key === 'chat_endpoint' && serviceType.type_code === 'dify_workflow') {
            completeConfigData[field.key] = '/v1/chat-messages';
          }
        });
        
        setFormData({
          config_name: config.serviceName || '',
          base_url: config.baseUrl || '',
          is_active: config.isActive !== undefined ? config.isActive : false,
          is_default: config.isDefault !== undefined ? config.isDefault : false,
          config_data: completeConfigData,
          encrypted_data: completeEncryptedData
        });
      } else {
        // 创建新配置 - 根据字段定义生成默认配置数据
        const defaultConfigData: Record<string, any> = {};
        const defaultEncryptedData: Record<string, string> = {};
        
        specificFields.forEach(field => {
          const defaultValue = field.key === 'api_path' && serviceType.type_code === 'dify_workflow' ? '/v1/workflows/run' :
                          field.key === 'chat_endpoint' && serviceType.type_code === 'dify_workflow' ? '/v1/chat-messages' :
                          field.key === 'timeout' ? 30 :
                          field.type === 'switch' ? false :
                          undefined;
          
          if (defaultValue !== undefined) {
            if (field.encrypted) {
              defaultEncryptedData[field.key] = String(defaultValue);
            } else {
              defaultConfigData[field.key] = defaultValue;
            }
          }
        });

        setFormData({
          config_name: `${serviceType.type_name}配置`,
          base_url: '',
          is_active: true,
          is_default: false,
          config_data: defaultConfigData,
          encrypted_data: defaultEncryptedData
        });
      }
      setErrors([]);
    }
  }, [isOpen, config, serviceType]);

  // 表单验证
  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    // 基础验证
    if (!formData.config_name?.trim()) {
      newErrors.push('配置名称不能为空');
    }

    if (!formData.base_url?.trim()) {
      newErrors.push('服务地址不能为空');
    } else {
      try {
        new URL(formData.base_url);
      } catch {
        newErrors.push('请输入有效的URL地址');
      }
    }

    
    // 服务特定字段验证
    const specificFields = getServiceSpecificFields(serviceType, config?.configData);
    specificFields.forEach(field => {
      if (field.required) {
        // 检查普通配置字段
        const normalValue = formData.config_data[field.key];
        if (!normalValue || (typeof normalValue === 'string' && !normalValue.trim())) {
          // 检查加密配置字段
          const encryptedValue = formData.encrypted_data[field.key];
          if (!encryptedValue || !encryptedValue.trim()) {
            newErrors.push(`${field.label}不能为空`);
          }
        }
      }
    });

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  // 测试连接
  const testConnection = async () => {
    if (!formData.base_url) return;

    setIsTestingConnection(true);
    try {
      let testUrl = `${formData.base_url}/health`;
      let testHeaders: Record<string, string> = {};
      let testMethod = 'GET';
      let testBody: string | undefined;
      
      // 对于Dify工作流，使用特殊的测试方式
      if (serviceType.type_code === 'dify_workflow') {
        const apiPath = formData.config_data.api_path || '/v1/workflows/run';
        testUrl = `${formData.base_url}${apiPath}`;
        testHeaders = {
          'Authorization': `Bearer ${formData.config_data.bearer_token}`,
          'Content-Type': 'application/json'
        };
        testMethod = 'POST';
        testBody = JSON.stringify({ 
          inputs: {}, 
          response_mode: "blocking",
          user: "test" 
        });
      }
      
      // 对于Coze工作流，使用特殊的测试方式
      if (serviceType.type_code === 'coze_workflow') {
        testUrl = `${formData.base_url}/open_api/v2/chat`;
        testHeaders = {
          'Authorization': `Bearer ${formData.config_data.api_key}`,
          'Content-Type': 'application/json'
        };
        testMethod = 'POST';
        testBody = JSON.stringify({
          conversation_id: "test",
          bot_id: formData.config_data.workflow_id || "test",
          user: "test",
          query: "hello",
          stream: false
        });
      }
      
      const response = await fetch(testUrl, {
        method: testMethod,
        headers: testHeaders,
        ...(testBody && { body: testBody }),
        signal: AbortSignal.timeout(5000)
      });
      
      // 根据不同状态码和服务类型判断结果
      if (serviceType.type_code === 'dify_workflow') {
        // Dify工作流可能返回400（参数问题）但服务是可用的
        if (response.ok || response.status === 400) {
          addToast('Dify工作流连接测试成功！', 'success');
        } else if (response.status === 401) {
          addToast('Bearer Token认证失败，请检查Token是否正确', 'error');
        } else {
          addToast(`连接测试失败：HTTP ${response.status}`, 'error');
        }
      } else if (serviceType.type_code === 'coze_workflow') {
        // Coze工作流可能返回400（参数问题）但服务是可用的
        if (response.ok || response.status === 400) {
          addToast('Coze工作流连接测试成功！', 'success');
        } else if (response.status === 401) {
          addToast('API密钥认证失败，请检查密钥是否正确', 'error');
        } else if (response.status === 403) {
          addToast('工作流ID无权访问，请检查工作流ID是否正确', 'error');
        } else {
          addToast(`连接测试失败：HTTP ${response.status}`, 'error');
        }
      } else {
        if (response.ok) {
          addToast('连接测试成功！', 'success');
        } else {
          addToast(`连接测试失败：HTTP ${response.status}`, 'error');
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        addToast('连接测试超时，请检查服务地址是否正确', 'error');
      } else {
        addToast(`连接测试失败：${error instanceof Error ? error.message : '网络错误'}`, 'error');
      }
    } finally {
      setIsTestingConnection(false);
    }
  };

  // 处理表单提交
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      // 合并 config_data 和 encrypted_data 为一个统一的配置对象
      const combinedConfigData = {
        ...formData.config_data,
        ...formData.encrypted_data
      };
      
      const finalFormData = {
        ...formData,
        config_data: combinedConfigData
      };
      
      console.log('🔧 [SAVE] 保存配置数据:', {
        normal_fields: Object.keys(formData.config_data).length,
        encrypted_fields: Object.keys(formData.encrypted_data).length,
        total_fields: Object.keys(combinedConfigData).length
      });
      
      await onSave(finalFormData);
      onClose();
    } catch (error) {
      setErrors([error instanceof Error ? error.message : '保存失败']);
    } finally {
      setIsSaving(false);
    }
  };

  // 处理输入变化
  const handleInputChange = (key: string, value: string | number | boolean, isConfigData = false, isEncrypted = false) => {
    setFormData(prev => {
      if (isEncrypted) {
        return {
          ...prev,
          encrypted_data: { ...prev.encrypted_data, [key]: String(value) }
        };
      } else if (isConfigData) {
        return {
          ...prev,
          config_data: { ...prev.config_data, [key]: value }
        };
      } else {
        return {
          ...prev,
          [key]: value
        };
      }
    });
    
    // 清除相关错误
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  // JSON验证函数
  const validateJSON = (jsonString: string): { isValid: boolean; error?: string } => {
    if (!jsonString.trim()) {
      return { isValid: true };
    }
    try {
      JSON.parse(jsonString);
      return { isValid: true };
    } catch (error) {
      return { isValid: false, error: error instanceof Error ? error.message : '无效的JSON格式' };
    }
  };

  // 处理JSON输入变化
  const handleJsonInputChange = (type: 'config_data' | 'encrypted_data', value: string) => {
    if (type === 'config_data') {
      setConfigDataJson(value);
      const validation = validateJSON(value);
      if (validation.isValid && value.trim()) {
        try {
          const parsed = JSON.parse(value);
          setFormData(prev => ({ ...prev, config_data: parsed }));
        } catch {}
      }
      setJsonErrors(prev => ({
        ...prev,
        config_data: validation.error
      }));
    } else {
      setEncryptedDataJson(value);
      const validation = validateJSON(value);
      if (validation.isValid && value.trim()) {
        try {
          const parsed = JSON.parse(value);
          setFormData(prev => ({ ...prev, encrypted_data: parsed }));
        } catch {}
      }
      setJsonErrors(prev => ({
        ...prev,
        encrypted_data: validation.error
      }));
    }
  };

  // 渲染表单字段
  const renderField = (field: ConfigField): React.ReactElement => {
    const normalValue = formData.config_data[field.key] || '';
    const encryptedValue = formData.encrypted_data[field.key] || '';
    const currentValue = field.encrypted ? encryptedValue : normalValue;
    
    switch (field.type) {
      case 'switch':
        return (
          <div key={field.key} className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-900">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              <button
                type="button"
                onClick={() => handleInputChange(field.key, !normalValue, true, field.encrypted)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  normalValue ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    normalValue ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            {field.description && (
              <p className="text-xs text-gray-500">{field.description}</p>
            )}
            {field.encrypted && (
              <p className="text-xs text-orange-600 flex items-center">
                <i className="ri-lock-line mr-1"></i>
                敏感信息，将加密存储
              </p>
            )}
          </div>
        );

      case 'select':
        return (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-900">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <select
              value={String(currentValue)}
              onChange={(e) => handleInputChange(field.key, e.target.value, true, field.encrypted)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">请选择...</option>
              {field.options?.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {field.description && (
              <p className="text-xs text-gray-500">{field.description}</p>
            )}
            {field.encrypted && (
              <p className="text-xs text-orange-600 flex items-center">
                <i className="ri-lock-line mr-1"></i>
                敏感信息，将加密存储
              </p>
            )}
          </div>
        );

      default:
        return (
          <div key={field.key} className="space-y-2">
            <label className="block text-sm font-medium text-gray-900">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <div className="relative">
              <input
                type={field.type}
                value={String(currentValue)}
                onChange={(e) => handleInputChange(field.key, e.target.value, true, field.encrypted)}
                placeholder={field.placeholder}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  field.encrypted ? 'pr-10 border-orange-200' : 'border-gray-300'
                }`}
              />
              {field.encrypted && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <i className="ri-lock-line text-orange-500"></i>
                </div>
              )}
            </div>
            {field.description && (
              <p className="text-xs text-gray-500">{field.description}</p>
            )}
            {field.encrypted && (
              <p className="text-xs text-orange-600 flex items-center">
                <i className="ri-lock-line mr-1"></i>
                敏感信息，将加密存储
              </p>
            )}
          </div>
        );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* 遮罩层 */}
      <div className="fixed inset-0 bg-black bg-opacity-50 modal-overlay" onClick={onClose} />
      
      {/* Modal 内容 */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden modal-content">
          {/* 头部 */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              {config ? '编辑配置' : '添加配置'} - {serviceType.type_name}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* 表单内容 */}
          <div className="flex flex-col lg:flex-row overflow-hidden">
            {/* 左侧：简化的配置表单 */}
            <div className="flex-1 lg:w-1/2 p-6 overflow-y-auto">
              <form onSubmit={handleSubmit} className="space-y-6">
            {/* 错误提示 */}
            {errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <i className="ri-error-warning-line text-red-600 mr-2"></i>
                  <span className="text-sm font-medium text-red-800">请修正以下错误：</span>
                </div>
                <ul className="text-sm text-red-700 space-y-1">
                  {errors.map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* 基础配置 */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-900 border-b border-gray-200 pb-2">
                基础配置
              </h4>
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-900">
                  配置名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.config_name}
                  onChange={(e) => handleInputChange('config_name', e.target.value)}
                  placeholder="请输入配置名称"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-900">
                  服务地址 <span className="text-red-500">*</span>
                </label>
                <div className="flex space-x-2">
                  <input
                    type="url"
                    value={formData.base_url}
                    onChange={(e) => handleInputChange('base_url', e.target.value)}
                    placeholder="请输入服务地址，如：http://127.0.0.1:5000"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={testConnection}
                    disabled={isTestingConnection || !formData.base_url}
                    className="px-3 py-2 bg-gray-100 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isTestingConnection ? (
                      <i className="ri-loader-line animate-spin"></i>
                    ) : (
                      <i className="ri-wifi-line"></i>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-900">启用配置</label>
                <button
                  type="button"
                  onClick={() => handleInputChange('is_active', !formData.is_active)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.is_active ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.is_active ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-900">设为默认</label>
                <button
                  type="button"
                  onClick={() => handleInputChange('is_default', !formData.is_default)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.is_default ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      formData.is_default ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* 服务配置 */}
            {(() => {
              const specificFields = getServiceSpecificFields(serviceType, config?.configData);
              const normalFields = specificFields.filter(field => !field.encrypted);
              const encryptedFields = specificFields.filter(field => field.encrypted);
              
              if (specificFields.length > 0) {
                return (
                  <div className="space-y-6">
                    {/* 普通配置 */}
                    {normalFields.length > 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900 border-b border-gray-200 pb-2 flex items-center">
                          <i className="ri-settings-3-line mr-2 text-blue-600"></i>
                          基础配置
                        </h4>
                        {normalFields.map(renderField)}
                      </div>
                    )}
                    
                    {/* 敏感配置 */}
                    {encryptedFields.length > 0 && (
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900 border-b border-orange-200 pb-2 flex items-center">
                          <i className="ri-lock-password-line mr-2 text-orange-600"></i>
                          敏感配置
                          <span className="ml-2 text-xs font-normal text-orange-600">(加密存储)</span>
                        </h4>
                        {encryptedFields.map(renderField)}
                      </div>
                    )}

                    {/* JSON配置编辑器 */}
                    <div className="space-y-6">
                      <h4 className="text-sm font-semibold text-gray-900 border-b border-purple-200 pb-2 flex items-center">
                        <i className="ri-code-box-line mr-2 text-purple-600"></i>
                        JSON配置编辑器
                        <span className="ml-2 text-xs font-normal text-purple-600">(管理员专用)</span>
                      </h4>
                      
                      {/* 基础配置 (config_data) */}
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-900">
                          基础配置 (config_data)
                          <span className="ml-2 text-xs text-gray-500">明文存储，JSON格式</span>
                        </label>
                        <div className="relative">
                          <textarea
                            value={configDataJson}
                            onChange={(e) => handleJsonInputChange('config_data', e.target.value)}
                            placeholder='{"key": "value", "timeout": 30}'
                            className={`w-full h-32 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 font-mono text-sm ${
                              jsonErrors.config_data ? 'border-red-300' : 'border-gray-300'
                            }`}
                            spellCheck={false}
                          />
                          {jsonErrors.config_data && (
                            <div className="mt-1 text-xs text-red-600 flex items-center">
                              <i className="ri-error-warning-line mr-1"></i>
                              {jsonErrors.config_data}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* 敏感配置 (encrypted_data) */}
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-900">
                          敏感配置 (encrypted_data)
                          <span className="ml-2 text-xs text-orange-500">加密存储，JSON格式</span>
                        </label>
                        <div className="relative">
                          <textarea
                            value={encryptedDataJson}
                            onChange={(e) => handleJsonInputChange('encrypted_data', e.target.value)}
                            placeholder='{"bearer_token": "your-token", "api_key": "your-key"}'
                            className={`w-full h-32 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 font-mono text-sm ${
                              jsonErrors.encrypted_data ? 'border-red-300' : 'border-gray-300'
                            }`}
                            spellCheck={false}
                          />
                          {jsonErrors.encrypted_data && (
                            <div className="mt-1 text-xs text-red-600 flex items-center">
                              <i className="ri-error-warning-line mr-1"></i>
                              {jsonErrors.encrypted_data}
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                        <div className="flex items-start">
                          <i className="ri-information-line text-purple-600 mr-2 mt-0.5"></i>
                          <div className="text-xs text-purple-700">
                            <p className="font-medium mb-1">管理员说明：</p>
                            <ul className="space-y-0.5">
                              <li>• <strong>config_data</strong>：普通配置，明文存储</li>
                              <li>• <strong>encrypted_data</strong>：敏感配置，加密存储</li>
                              <li>• JSON格式必须是有效的对象</li>
                              <li>• 修改JSON会实时更新对应配置</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              } else {
                return (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center">
                      <i className="ri-information-line text-blue-600 mr-2"></i>
                      <div>
                        <h4 className="font-medium text-blue-900">JSON配置模式</h4>
                        <p className="text-blue-700 text-sm mt-1">
                          服务类型：{serviceType.type_name}
                          <br />
                          此服务类型使用JSON配置方式，所有配置将通过 config_data 和 encrypted_data 字段进行管理。
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }
            })()}

                {/* 操作按钮 */}
                <div className="flex space-x-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSaving ? (
                      <>
                        <i className="ri-loader-line animate-spin mr-2"></i>
                        保存中...
                      </>
                    ) : (
                      '保存配置'
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* 右侧：配置详情 */}
            <div className="flex-1 lg:w-1/2 bg-gradient-to-b from-gray-50 to-gray-100 border-l border-gray-200 p-6 overflow-y-auto space-y-6">
              {/* 连接状态详情 */}
              {config && (
                <ConnectionStatusDetail
                  config={{
                    id: config.id,
                    connectionStatus: config.connectionStatus,
                    lastTestAt: config.lastTestAt,
                    lastTestResult: config.lastTestResult,
                    baseUrl: config.baseUrl,
                    isActive: config.isActive,
                    createdAt: config.createdAt,
                    updatedAt: config.updatedAt
                  }}
                  onTestConnection={testConnection}
                  isTestingConnection={isTestingConnection}
                />
              )}

              {/* 配置数据详情 */}
              {(config?.configData && Object.keys(config.configData).length > 0) && (
                <ConfigDataViewer
                  title="基础配置"
                  data={config.configData}
                  showSensitive={false}
                />
              )}

              {/* 敏感配置数据 */}
              {(config?.decryptedData && Object.keys(config.decryptedData).length > 0) && (
                <ConfigDataViewer
                  title="敏感配置（已解密）"
                  data={config.decryptedData}
                  showSensitive={true}
                />
              )}
              
              {/* 当前表单数据预览 */}
              {!config && (Object.keys(formData.config_data).length > 0 || Object.keys(formData.encrypted_data).length > 0) && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">配置预览</h4>
                  
                  {Object.keys(formData.config_data).length > 0 && (
                    <div className="mb-3">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">基础配置：</h5>
                      <div className="bg-white rounded border border-gray-200 p-2 text-xs font-mono">
                        {JSON.stringify(formData.config_data, null, 2)}
                      </div>
                    </div>
                  )}
                  
                  {Object.keys(formData.encrypted_data).length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium text-orange-700 mb-2">敏感配置：</h5>
                      <div className="bg-orange-50 rounded border border-orange-200 p-2 text-xs font-mono">
                        {JSON.stringify(Object.fromEntries(
                          Object.entries(formData.encrypted_data).map(([k, v]) => [k, '***'])
                        ), null, 2)}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 调试信息 */}
              {config && (
                <DebugDataViewer
                  title="原始配置数据"
                  data={config}
                  defaultExpanded={false}
                  showOnlyInDev={true}
                />
              )}

              {/* 配置说明 */}
              {!config && (
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <i className="ri-lightbulb-line text-blue-600 mr-3 mt-1 text-xl"></i>
                    <div>
                      <h4 className="font-medium text-blue-900 mb-2">三字段配置架构</h4>
                      <div className="space-y-2 text-sm text-blue-700">
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                          <strong>base_url</strong>: 服务基础地址
                        </div>
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-green-600 rounded-full mr-2"></div>
                          <strong>config_data</strong>: 普通配置（明文存储）
                        </div>
                        <div className="flex items-center">
                          <div className="w-2 h-2 bg-orange-600 rounded-full mr-2"></div>
                          <strong>encrypted_data</strong>: 敏感配置（加密存储）
                        </div>
                      </div>
                      <p className="text-blue-700 text-sm mt-3">
                        智能分类：系统会根据字段名自动识别敏感信息并加密存储。
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceConfigModal;