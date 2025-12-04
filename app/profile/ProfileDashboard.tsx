'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useServiceUrl } from '../../utils/configContext';
import { getEffectiveApiConfigSync } from '../../utils/localConfig';
import ServiceConfigTab from './components/ServiceConfigTab';
import MiniMaxConfigTab from './components/MiniMaxConfigTab';

// TypeScript 接口定义
interface ProjectStats {
  total_projects: number;
  monthly_projects: number;
  favorite_projects: number;
  type_stats: { [key: string]: number };
  status_stats: { [key: string]: number };
}

interface Project {
  id: string;
  project_name: string;
  project_type: string;
  status: string;
  created_at: string;
  updated_at: string;
  is_favorite: boolean;
  project_data?: any;
  result_data?: any;
  files?: any;
  tags?: string;
}

interface TaskStats {
  total_tasks: number;
  platform_stats: { [key: string]: number };
  status_stats: { [key: string]: number };
  success_rate: number;
  monthly_tasks: number;
}

interface UserActivityStats {
  total_usage_time: number;
  login_count: number;
  storage_used: number;
  ai_calls: number;
  weekly_activity: number;
  favorite_count: number;
}

// 数字人项目相关接口定义
interface DigitalHumanCallParams {
  model_id?: number;
  model_name?: string;
  audio_path?: string;
  audio_input_mode?: string;
  video_aspect_ratio?: string | null;
  task_creation_time?: string;
}

interface DigitalHumanExecutionResult {
  task_id?: string;
  video_url?: string;
  workflow_id?: string;
  workflow_run_id?: string;
  elapsed_time?: number;
  status?: string;
  success?: boolean;
  progress?: number;
  created_at?: number;
  finished_at?: number;
}


export default function ProfileDashboard() {
  const router = useRouter();
  const mainApiUrl = useServiceUrl('main_api');
  
  // 获取本地API配置
  const getLocalApiConfig = () => {
    const localConfig = getEffectiveApiConfigSync();
    return localConfig.baseUrl;
  };
  
  // 获取最终API地址，优先使用配置文件
  const getApiUrl = () => {
    const localUrl = getLocalApiConfig();
    return localUrl || mainApiUrl;
  };
  
  // 定义所有可能的标签页类型
  type TabType = 'minimax' | 'settings';
  
  const [activeTab, setActiveTab] = useState<TabType>('settings');
  const [isEditing, setIsEditing] = useState(false);
  const [userInfo, setUserInfo] = useState({
    id: '',
    username: '',
    email: '',
    phone: '',
    last_login: '',
    avatar: '',
    role: '',
    created_at: '',
    login_count: 0
  });
  const [userLoading, setUserLoading] = useState(true);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  
  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${getApiUrl()}/api/users/${userInfo.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          phone: userInfo.phone
        })
      });
      
      const data = await response.json();
      if (response.ok) {
        setIsEditing(false);
        alert('信息更新成功！');
        fetchUserInfo(); // 重新获取数据
      } else {
        alert(data.error || '更新失败');
      }
    } catch (error) {
      console.error('更新用户信息失败:', error);
      alert('更新失败');
    }
  };

  
  const tabs: Array<{ id: TabType; name: string; icon: string }> = [
    { id: 'settings', name: '个人信息', icon: 'ri-user-line' },
    { id: 'minimax', name: 'AI平台密钥配置', icon: 'ri-voice-recognition-line' }

  ];

  // 项目管理状态
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectStats, setProjectStats] = useState<ProjectStats>({
    total_projects: 0,
    monthly_projects: 0,
    favorite_projects: 0,
    type_stats: {},
    status_stats: {}
  });
  const [loading, setLoading] = useState(false);
  const [projectFilters, setProjectFilters] = useState({
    type: '',
    status: '',
    search: '',
    page: 1,
    limit: 10
  });
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);
  
  // 分页相关状态
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalProjects, setTotalProjects] = useState(0);
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  
  // 音频播放状态管理
  const [audioLoadingState, setAudioLoadingState] = useState<{
    [key: string]: 'loading' | 'loaded' | 'error'
  }>({});
  
  const [audioValidation, setAudioValidation] = useState<{
    [key: string]: boolean
  }>({});
  
  // 音频URL验证缓存
  const [audioValidationCache, setAudioValidationCache] = useState<{
    [url: string]: { valid: boolean; timestamp: number }
  }>({});

  // 视频预览模态窗口状态
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string | null>(null);
  const [currentVideoProjectId, setCurrentVideoProjectId] = useState<string | null>(null);
  
  // 视频尺寸和方向状态
  const [videoAspectRatios, setVideoAspectRatios] = useState<{[key: string]: number}>({});
  const [portraitVideos, setPortraitVideos] = useState<{[key: string]: boolean}>({});

  // 任务统计状态
  const [taskStats, setTaskStats] = useState<TaskStats>({
    total_tasks: 0,
    platform_stats: {},
    status_stats: {},
    success_rate: 0,
    monthly_tasks: 0
  });

  // 用户活动统计状态
  const [userActivity, setUserActivity] = useState<UserActivityStats>({
    total_usage_time: 0,
    login_count: 0,
    storage_used: 0,
    ai_calls: 0,
    weekly_activity: 0,
    favorite_count: 0
  });
  
  const [statsLoading, setStatsLoading] = useState(false);
  
  // 发布任务状态管理
  const [publishTaskStatuses, setPublishTaskStatuses] = useState<{
    [taskId: string]: {
      status: number;
      status_name: string;
      loading: boolean;
      error?: string;
    }
  }>({});

  // 项目类型映射
  const projectTypeMap: { [key: string]: string } = {
    'copywriting': '智能文案',
    'tts': 'TTS转换',
    'digital-human': '数字人生成',
    'editing': '智能剪辑',
    'publishing': '多平台发布'
  };

  // 状态映射
  const statusMap: { [key: string]: string } = {
    'draft': '草稿',
    'processing': '进行中',
    'completed': '已完成',
    'failed': '失败'
  };

  // 获取项目列表 - 暂时禁用，个人资料页面不需要
  /*
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      
      // 添加分页参数
      params.append('page', currentPage.toString());
      params.append('limit', itemsPerPage.toString());
      
      // 添加筛选条件
      if (projectFilters.type) params.append('type', projectFilters.type);
      if (projectFilters.status) params.append('status', projectFilters.status);
      if (projectFilters.search) params.append('search', projectFilters.search);
      
      const response = await fetch(`${getApiUrl()}/api/projects?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setProjects(data.data.projects || []);
        setTotalProjects(data.data.total || 0);
      }
    } catch (error) {
      console.error('获取项目列表失败:', error);
      setProjects([]);
      setTotalProjects(0);
    } finally {
      setLoading(false);
    }
  };
  */

  // 获取项目统计 - 暂时禁用，个人资料页面不需要
  /*
  const fetchProjectStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${getApiUrl()}/api/projects/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success) {
        setProjectStats(data.data);
      }
    } catch (error) {
      console.error('获取项目统计失败:', error);
    }
  };
  */

  // 获取任务统计 - 暂时禁用，个人资料页面不需要
  /*
  const fetchTaskStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${getApiUrl()}/api/publish/status`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      if (data.success && data.data) {
        const stats = data.data;
        // 处理平台统计
        const platformStats: { [key: string]: number } = {};
        const platformMap: { [key: number]: string } = {
          1: '抖音',
          2: '视频号',
          3: '小红书',
          4: '快手'
        };
        
        if (stats.tasks && Array.isArray(stats.tasks)) {
          stats.tasks.forEach((task: any) => {
            const platformName = platformMap[task.platform] || '未知平台';
            platformStats[platformName] = (platformStats[platformName] || 0) + 1;
          });
        }

        // 处理状态统计
        const statusStats: { [key: string]: number } = {};
        const statusMap: { [key: number]: string } = {
          0: '未开始',
          1: '进行中', 
          2: '已完成',
          3: '失败',
          4: '已取消'
        };

        if (stats.status_statistics && Array.isArray(stats.status_statistics)) {
          stats.status_statistics.forEach((stat: any) => {
            const statusName = statusMap[stat.status] || '未知状态';
            statusStats[statusName] = stat.count;
          });
        }

        // 计算成功率
        const completed = statusStats['已完成'] || 0;
        const failed = statusStats['失败'] || 0;
        const total = completed + failed;
        const successRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        setTaskStats({
          total_tasks: stats.total_count || 0,
          platform_stats: platformStats,
          status_stats: statusStats,
          success_rate: successRate,
          monthly_tasks: Math.floor((stats.total_count || 0) / 3) // 模拟月度数据
        });
      }
    } catch (error) {
      console.error('获取任务统计失败:', error);
      // 设置默认模拟数据
      setTaskStats({
        total_tasks: 25,
        platform_stats: { '抖音': 10, '视频号': 8, '小红书': 4, '快手': 3 },
        status_stats: { '已完成': 20, '进行中': 3, '失败': 1, '未开始': 1 },
        success_rate: 95,
        monthly_tasks: 8
      });
    }
  };
  */

  // 获取用户活动统计 - 暂时禁用，个人资料页面不需要
  /*
  const fetchUserActivity = async () => {
    try {
      const token = localStorage.getItem('token');
      // 模拟数据，实际环境需要真实API
      setUserActivity({
        total_usage_time: 168, // 小时
        login_count: userInfo.login_count || 45,
        storage_used: 1.2, // GB
        ai_calls: 328,
        weekly_activity: 85, // 百分比
        favorite_count: projectStats.favorite_projects || 0
      });
    } catch (error) {
      console.error('获取用户活动统计失败:', error);
    }
  };
  */

  // 获取发布任务状态 - 暂时禁用，个人资料页面不需要
  /*
  const fetchPublishTaskStatus = async (taskId: string) => {
    // 设置加载状态
    setPublishTaskStatuses(prev => ({
      ...prev,
      [taskId]: { ...prev[taskId], loading: true, error: undefined }
    }));

    try {
      const response = await fetch(`${getApiUrl()}/api/publish/status?task_id=${taskId}`);
      const data = await response.json();

      if (response.ok && data.success && data.data?.tasks?.length > 0) {
        const taskData = data.data.tasks[0];
        const statusNames: { [key: number]: string } = {
          0: '未开始',
          1: '进行中', 
          2: '已完成',
          3: '失败',
          4: '已取消'
        };

        setPublishTaskStatuses(prev => ({
          ...prev,
          [taskId]: {
            status: taskData.status,
            status_name: statusNames[taskData.status] || '未知',
            loading: false
          }
        }));
      } else {
        throw new Error(data.error || '获取任务状态失败');
      }
    } catch (error) {
      console.error('获取发布任务状态失败:', error);
      setPublishTaskStatuses(prev => ({
        ...prev,
        [taskId]: {
          ...prev[taskId],
          loading: false,
          error: error instanceof Error ? error.message : '网络错误'
        }
      }));
    }
  };
  */

  // 获取用户信息 - 这个保留，个人资料页面需要
  const fetchUserInfo = async () => {
    setUserLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
        const data = await response.json();
      if (response.ok && data.user) {
        setUserInfo({
          id: data.user.id || '',
          username: data.user.username || '',
          email: data.user.email || '',
          phone: data.user.phone || '未设置',
          last_login: data.user.last_login || '',
          avatar: data.user.avatar_url || '',
          role: data.user.role || '',
          created_at: data.user.created_at || '',
          login_count: data.user.login_count || 0
        });
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    } finally {
      setUserLoading(false);
    }
  };

  

  

  

  // 分页处理函数
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setExpandedProject(null); // 切换页面时收起详情
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // 重置到第一页
    setExpandedProject(null); // 收起详情
  };

  const handleFilterChange = (newFilters: typeof projectFilters) => {
    setProjectFilters(newFilters);
    setCurrentPage(1); // 筛选变化时重置到第一页
    setExpandedProject(null); // 收起详情
  };

  // 计算分页信息
  const totalPages = Math.ceil(totalProjects / itemsPerPage);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalProjects);

  // 切换项目详情展开状态
  const toggleProjectDetails = (projectId: string) => {
    setExpandedProject(expandedProject === projectId ? null : projectId);
  };

  // 音频加载状态处理函数
  const handleAudioLoad = (projectId: string, index: number, state: 'loading' | 'loaded' | 'error') => {
    const key = `${projectId}_audio_${index}`;
    setAudioLoadingState(prev => ({
      ...prev,
      [key]: state
    }));
  };



  // 处理退出登录
  const handleLogout = async () => {
    try {
      // 调用后端登出接口，清除设备绑定
      const token = localStorage.getItem('token');
      if (token) {
        const response = await fetch(`${getApiUrl()}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        
        // 即使后端调用失败，也要清理本地存储
        if (!response.ok) {
          console.warn('后端登出调用失败，但继续清理本地存储');
        }
      }
    } catch (error) {
      console.warn('登出过程中出现错误，但继续清理本地存储:', error);
    } finally {
      // 清理本地存储和状态
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setIsLoggedIn(false);
      setUserInfo({
        id: '',
        username: '',
        email: '',
        phone: '',
        last_login: '',
        avatar: '',
        role: '',
        created_at: '',
        login_count: 0
      });
      setShowUserMenu(false);
      // 跳转到登录页面
      router.push('/login');
    }
  };

  // 检查登录状态
  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      setIsLoggedIn(true);
      setUserInfo(JSON.parse(user));
    }
  }, []);

  // 页面初始化时获取用户信息
  useEffect(() => {
    fetchUserInfo();
  }, []);

  


  // 简化统计数据，直接使用静态数据避免不必要的API调用
  const statsData = [
    { label: 'AI平台配置', value: '2', icon: 'ri-settings-3-line', color: 'blue' },
    { label: '账户状态', value: userInfo.role === 'admin' ? '管理员' : '正常', icon: 'ri-shield-check-line', color: 'green' },
    { label: '登录次数', value: userInfo.login_count?.toString() || '0', icon: 'ri-login-line', color: 'purple' },
    { label: '使用状态', value: '活跃', icon: 'ri-user-smile-line', color: 'orange' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-cyan-50/30">
      {/* 顶部用户信息栏 */}
      <div className="fixed top-0 right-0 z-[60] p-4 lg:p-6">
        {isLoggedIn ? (
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 p-2 lg:p-3 bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-cyan-100"
            >
              {userInfo.avatar ? (
                <img 
                  src={userInfo.avatar} 
                  alt="用户头像" 
                  className="w-10 h-10 rounded-full object-cover border-2 border-cyan-200"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const defaultAvatar = document.createElement('div');
                      defaultAvatar.className = 'w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold';
                      defaultAvatar.textContent = userInfo?.username?.charAt(0).toUpperCase() || 'U';
                      parent.insertBefore(defaultAvatar, target);
                    }
                  }}
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold">
                  {userInfo?.username?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <div className="hidden sm:block text-left">
                <div className="text-sm font-semibold text-cyan-800">{userInfo?.username || '用户'}</div>
                <div className="text-xs text-cyan-600">个人中心</div>
              </div>
              <i className={`ri-arrow-down-s-line text-cyan-600 text-lg transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`}></i>
            </button>
            
            {/* 下拉菜单 */}
            {showUserMenu && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-cyan-100 overflow-hidden z-50">
                <div className="p-2">
                  <Link
                    href="/profile"
                    className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-lg transition-all duration-200 group"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="ri-user-line text-gray-500 group-hover:text-cyan-600 text-lg"></i>
                    <span className="font-medium">个人资料</span>
                  </Link>
                  {userInfo?.role === 'admin' && (
                    <Link
                      href="/users"
                      className="flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-lg transition-all duration-200 group"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <i className="ri-settings-line text-gray-500 group-hover:text-cyan-600 text-lg"></i>
                      <span className="font-medium">用户管理</span>
                    </Link>
                  )}
                  <div className="border-t border-gray-200 my-2"></div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all duration-200 group"
                  >
                    <i className="ri-logout-box-line text-gray-500 group-hover:text-red-600 text-lg"></i>
                    <span className="font-medium">退出登录</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="flex items-center space-x-3 p-2 lg:p-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <i className="ri-user-add-line text-xl"></i>
            <span className="font-medium">登录</span>
          </Link>
        )}
      </div>
      
      <main className="w-full">
        <div className="w-full px-2 lg:px-4 py-2 lg:py-4">
          <div className="w-full">
            <div className="sticky top-0 z-50 bg-black mb-8 lg:mb-12 pb-4 mt-0 relative">
              {/* 左侧跳转按钮组 */}
              <div className="absolute left-4 top-8 flex space-x-3">
                <button
                  onClick={() => router.push('/sora2')}
                  className="bg-cyan-500/80 backdrop-blur-lg text-white px-4 py-2 rounded-lg hover:bg-cyan-600 transition-all duration-200 flex items-center space-x-2 shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Sora2</span>
                </button>
                  <button
                  onClick={() => router.push('/multichat')}
                  className="bg-cyan-500/80 backdrop-blur-lg text-white px-4 py-2 rounded-lg hover:bg-cyan-600 transition-all duration-200 flex items-center space-x-2 shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span>AI对话</span>
                </button>
              </div>

              <div className="flex flex-col items-center justify-center mb-8">
                <div className="flex items-center justify-center mb-4">
                  <h1 className="text-4xl lg:text-6xl font-extrabold text-white drop-shadow-2xl">聚梦科技AI</h1>
                  {/* 商业版标签 */}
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
            
            <div className="max-w-7xl mx-auto">
              {/* 用户信息卡片 */}
              <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-6">
                {userInfo.avatar ? (
                  <img 
                    src={userInfo.avatar} 
                    alt="用户头像" 
                    className="w-20 h-20 rounded-full object-cover border-4 border-white/50 shadow-lg"
                    onError={(e) => {
                      // 如果头像加载失败，显示默认图标
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                        const defaultAvatar = document.createElement('div');
                        defaultAvatar.className = 'w-20 h-20 bg-gradient-to-r from-cyan-600 to-cyan-700 rounded-full flex items-center justify-center';
                        defaultAvatar.innerHTML = '<i className="ri-user-line text-white text-3xl"></i>';
                        parent.appendChild(defaultAvatar);
                      }
                    }}
                  />
                ) : (
                  <div className="w-20 h-20 bg-gradient-to-r from-cyan-600 to-cyan-700 rounded-full flex items-center justify-center">
                    <i className="ri-user-line text-white text-3xl"></i>
          </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{userInfo.username}</h1>
                  <p className="text-gray-600 mb-1">{userInfo.email}</p>
                  <p className="text-gray-500 text-sm">{userInfo.role === 'admin' ? '管理员账户' : '普通用户'}</p>
                </div>
              </div>
            </div>
            
            {/* 统计数据 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {statsData.map((stat, index) => (
                <div key={index} className="bg-white/60 rounded-xl p-6 border border-white/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                    <div className={`w-12 h-12 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                      <i className={`${stat.icon} text-${stat.color}-600 text-xl`}></i>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

            {/* 导航标签 */}
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 mb-8">
              <div className="flex overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-4 whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'text-cyan-600 border-b-2 border-cyan-600 bg-cyan-50/50'
                      : 'text-gray-600 hover:text-cyan-600 hover:bg-cyan-50/30'
                  }`}
                >
                  <i className={tab.icon}></i>
                  <span>{tab.name}</span>
                </button>
              ))}
              </div>
            </div>

            {/* 主内容区域 */}
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-8">
            {activeTab === 'minimax' && (
              <MiniMaxConfigTab />
            )}

            {activeTab === 'settings' && (
                <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">账户设置</h2>
                  
                  {userLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-600"></div>
                      <span className="ml-2 text-gray-600">加载中...</span>
                    </div>
                  ) : (
                  <div className="space-y-8">
                    {/* 基本信息卡片 */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 shadow-sm border border-blue-200/30">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <i className="ri-user-line text-cyan-600 mr-2"></i>
                        基本信息
                      </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">用户名</label>
                          <div className="flex items-center space-x-3">
                            <input
                              type="text"
                              value={userInfo.username}
                              disabled
                              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 text-gray-800 font-medium"
                            />
                            <div className="px-3 py-1 bg-cyan-100 text-blue-700 text-xs font-medium rounded-full">
                              {userInfo.role === 'admin' ? '管理员' : '用户'}
                            </div>
                          </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">手机号码</label>
                            <input
                              type="tel"
                              value={userInfo.phone}
                              disabled
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 text-gray-800"
                            />
                          </div>
                          </div>
                          </div>
                        </div>
                )}
                      </div>
            )}
                  
                    </div>
                </div>
      </div>
      </div>
      </main>
    </div>
  );
}