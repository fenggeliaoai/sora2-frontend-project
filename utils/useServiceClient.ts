// 统一的服务客户端Hook
import { useConfig } from './configContext';
import { createApiClientHook, ApiClientOptions } from './apiClient';

/**
 * 统一的服务客户端Hook
 * 结合配置管理和API客户端功能
 */
export function useServiceClient(options?: ApiClientOptions) {
  const configContext = useConfig();
  const useApiClientHook = createApiClientHook(configContext);
  const apiClients = useApiClientHook(options);
  
  return {
    // 配置管理功能
    configs: configContext.configs,
    serviceTypes: configContext.serviceTypes,
    loading: configContext.loading,
    error: configContext.error,
    refreshConfigs: configContext.refreshConfigs,
    createConfig: configContext.createConfig,
    updateConfig: configContext.updateConfig,
    deleteConfig: configContext.deleteConfig,
    testConnection: configContext.testConnection,
    getServiceUrl: configContext.getServiceUrl,
    getConfigByServiceType: configContext.getConfigByServiceType,
    setDefaultConfig: configContext.setDefaultConfig,
    
    // API客户端功能
    ...apiClients,
  };
}

/**
 * 特定服务的Hook
 */

// 主API服务Hook
export function useMainApi(options?: ApiClientOptions) {
  const { mainApi } = useServiceClient(options);
  return mainApi;
}

// TTS服务Hook
export function useTTSApi(options?: ApiClientOptions) {
  const { ttsApi } = useServiceClient(options);
  return ttsApi;
}

// Matrix管理服务Hook
export function useMatrixApi(options?: ApiClientOptions) {
  const { matrixApi } = useServiceClient(options);
  return matrixApi;
}

// RPA服务Hook
export function useRPAApi(options?: ApiClientOptions) {
  const { rpaApi } = useServiceClient(options);
  return rpaApi;
}

// 小红书API Hook
export function useXHSApi(options?: ApiClientOptions) {
  const { xhsApi } = useServiceClient(options);
  return xhsApi;
}

// Dify工作流Hook
export function useDifyApi(options?: ApiClientOptions) {
  const { difyApi } = useServiceClient(options);
  return difyApi;
}

// 数字人服务Hook
export function useDigitalHumanApi(options?: ApiClientOptions) {
  const { digitalHumanApi } = useServiceClient(options);
  return digitalHumanApi;
}

// 快捷方法Hook
export function useServiceUrl(serviceType: string, endpoint = '') {
  const { getServiceUrl } = useServiceClient();
  return getServiceUrl(serviceType, endpoint);
}

export default useServiceClient;