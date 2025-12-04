// 重构的API客户端 - 支持动态服务配置
import { ServiceConfig } from './configContext';

export interface ApiClientOptions {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export class ApiClient {
  private configContext: any;
  private options: ApiClientOptions;
  
  constructor(configContext: any, options: ApiClientOptions = {}) {
    this.configContext = configContext;
    this.options = {
      timeout: 30000,
      retries: 3,
      retryDelay: 1000,
      ...options
    };
  }
  
  /**
   * 调用指定服务的API
   */
  async callService(
    serviceType: string, 
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<Response> {
    const baseUrl = this.configContext.getServiceUrl(serviceType);
    const url = `${baseUrl}${endpoint}`;
    
    // 准备请求头
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    // 添加认证头
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
      }
    }
    
    const finalOptions: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };
    
    // 执行请求（带重试机制）
    return this.executeWithRetry(url, finalOptions, serviceType);
  }
  
  /**
   * 带重试机制的请求执行
   */
  private async executeWithRetry(
    url: string, 
    options: RequestInit, 
    serviceType: string,
    attempt: number = 1
  ): Promise<Response> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.options.timeout);
      
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      // 更新连接状态
      if (response.ok) {
        this.updateConnectionStatus(serviceType, 'connected');
      } else {
        this.updateConnectionStatus(serviceType, 'failed');
      }
      
      return response;
      
    } catch (error) {
      // 更新连接状态
      this.updateConnectionStatus(serviceType, 'failed');
      
      // 重试逻辑
      if (attempt < this.options.retries!) {
        await this.delay(this.options.retryDelay! * attempt);
        return this.executeWithRetry(url, options, serviceType, attempt + 1);
      }
      
      throw error;
    }
  }
  
  /**
   * 更新服务连接状态
   */
  private updateConnectionStatus(serviceType: string, status: 'connected' | 'failed') {
    // 这里应该调用configContext的更新方法
    // 为了避免循环依赖，暂时跳过
  }
  
  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  // ========== 便捷方法 ==========
  
  /**
   * GET请求
   */
  async get<T = any>(serviceType: string, endpoint: string): Promise<T> {
    const response = await this.callService(serviceType, endpoint, { method: 'GET' });
    return this.handleResponse<T>(response);
  }
  
  /**
   * POST请求
   */
  async post<T = any>(serviceType: string, endpoint: string, data?: any): Promise<T> {
    const response = await this.callService(serviceType, endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
    return this.handleResponse<T>(response);
  }
  
  /**
   * PUT请求
   */
  async put<T = any>(serviceType: string, endpoint: string, data?: any): Promise<T> {
    const response = await this.callService(serviceType, endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
    return this.handleResponse<T>(response);
  }
  
  /**
   * DELETE请求
   */
  async delete<T = any>(serviceType: string, endpoint: string): Promise<T> {
    const response = await this.callService(serviceType, endpoint, { method: 'DELETE' });
    return this.handleResponse<T>(response);
  }
  
  /**
   * 文件上传请求
   */
  async upload<T = any>(
    serviceType: string, 
    endpoint: string, 
    file: File | FormData,
    onProgress?: (progress: number) => void
  ): Promise<T> {
    const formData = file instanceof FormData ? file : new FormData();
    if (file instanceof File) {
      formData.append('file', file);
    }
    
    // 对于文件上传，不设置Content-Type，让浏览器自动设置
    const response = await this.callService(serviceType, endpoint, {
      method: 'POST',
      body: formData,
      headers: {}, // 清空headers，让浏览器自动设置multipart/form-data
    });
    
    return this.handleResponse<T>(response);
  }
  
  /**
   * 处理响应
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch {
        // 无法解析错误信息，使用默认消息
      }
      throw new Error(errorMessage);
    }
    
    // 检查是否有内容
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return response.json();
    }
    
    // 非JSON响应，返回文本或空对象
    const text = await response.text();
    return (text ? text : {}) as T;
  }
}

// ========== 特定服务的API客户端类 ==========

/**
 * 主API服务客户端
 */
export class MainApiClient {
  constructor(private apiClient: ApiClient) {}
  
  // 项目管理
  async getProjects() {
    return this.apiClient.get('main_api', '/api/projects');
  }
  
  async createProject(projectData: any) {
    return this.apiClient.post('main_api', '/api/projects', projectData);
  }
  
  async updateProject(projectId: string, projectData: any) {
    return this.apiClient.put('main_api', `/api/projects/${projectId}`, projectData);
  }
  
  async deleteProject(projectId: string) {
    return this.apiClient.delete('main_api', `/api/projects/${projectId}`);
  }
  
  // 用户管理
  async getUsers() {
    return this.apiClient.get('main_api', '/api/users');
  }
  
  // 认证
  async login(credentials: { username: string; password: string }) {
    return this.apiClient.post('main_api', '/api/auth/login', credentials);
  }
  
  async logout() {
    return this.apiClient.post('main_api', '/api/auth/logout');
  }
  
  async getCurrentUser() {
    return this.apiClient.get('main_api', '/api/auth/me');
  }
}

/**
 * TTS服务客户端
 */
export class TTSApiClient {
  constructor(private apiClient: ApiClient) {}
  
  async synthesize(text: string, voice?: string) {
    return this.apiClient.post('tts_service', '/synthesize', { text, voice });
  }
  
  async getVoices() {
    return this.apiClient.get('tts_service', '/voices');
  }
  
  async cloneVoice(audioFile: File, speakerName: string) {
    const formData = new FormData();
    formData.append('audio', audioFile);
    formData.append('speaker_name', speakerName);
    
    return this.apiClient.upload('tts_service', '/clone', formData);
  }
}

/**
 * Matrix管理服务客户端
 */
export class MatrixApiClient {
  constructor(private apiClient: ApiClient) {}
  
  async getPublishQueue() {
    return this.apiClient.get('matrix_management', '/api/publish_queue');
  }
  
  async addToPublishQueue(taskData: any) {
    return this.apiClient.post('matrix_management', '/api/publish_queue', taskData);
  }
  
  async updateQueueTask(taskId: string, updateData: any) {
    return this.apiClient.put('matrix_management', `/api/publish_queue/${taskId}`, updateData);
  }
}

/**
 * RPA服务客户端
 */
export class RPAApiClient {
  constructor(private apiClient: ApiClient) {}
  
  async generateVideo(videoData: any) {
    return this.apiClient.post('rpa_service', '/generate_video', videoData);
  }
  
  async getVideoStatus(taskId: string) {
    return this.apiClient.get('rpa_service', `/video_status/${taskId}`);
  }
  
  async downloadVideo(taskId: string) {
    return this.apiClient.get('rpa_service', `/download/${taskId}`);
  }
}

/**
 * 小红书API客户端
 */
export class XHSApiClient {
  constructor(private apiClient: ApiClient) {}
  
  async getNotes(keyword: string) {
    return this.apiClient.get('xhs_api', `/notes?keyword=${encodeURIComponent(keyword)}`);
  }
  
  async getUser(userId: string) {
    return this.apiClient.get('xhs_api', `/user/${userId}`);
  }
}

/**
 * Dify工作流客户端
 */
export class DifyApiClient {
  constructor(private apiClient: ApiClient) {}
  
  async runWorkflow(workflowData: any) {
    return this.apiClient.post('dify_workflow', '/v1/workflows/run', workflowData);
  }
  
  async getWorkflowStatus(runId: string) {
    return this.apiClient.get('dify_workflow', `/v1/workflows/run/${runId}`);
  }
}

/**
 * 数字人服务客户端
 */
export class DigitalHumanApiClient {
  constructor(private apiClient: ApiClient) {}
  
  async generateVideo(videoData: any) {
    return this.apiClient.post('digital_human', '/generate', videoData);
  }
  
  async getAvailableModels() {
    return this.apiClient.get('digital_human', '/models');
  }
  
  async uploadAvatar(avatarFile: File) {
    return this.apiClient.upload('digital_human', '/upload_avatar', avatarFile);
  }
}

// ========== Hook工厂函数 ==========

/**
 * 创建API客户端Hook
 */
export function createApiClientHook(configContext: any) {
  return function useApiClient(options?: ApiClientOptions) {
    const apiClient = new ApiClient(configContext, options);
    
    return {
      apiClient,
      mainApi: new MainApiClient(apiClient),
      ttsApi: new TTSApiClient(apiClient),
      matrixApi: new MatrixApiClient(apiClient),
      rpaApi: new RPAApiClient(apiClient),
      xhsApi: new XHSApiClient(apiClient),
      difyApi: new DifyApiClient(apiClient),
      digitalHumanApi: new DigitalHumanApiClient(apiClient),
    };
  };
}

// ========== 默认导出 ==========

export default ApiClient;