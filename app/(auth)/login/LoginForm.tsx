
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getEffectiveApiConfigSync } from '@/utils/localConfig';

export default function LoginForm() {
  // 获取本地API配置
  const getLocalApiConfig = () => {
    const config = getEffectiveApiConfigSync();
    return config;
  };
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);

  // 处理视频自动播放
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // 尝试播放视频
      video.play().catch(error => {
        console.log('视频自动播放失败，可能需要用户交互:', error);
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // 使用配置文件中的API地址
      const apiConfig = getLocalApiConfig();
      console.log('🔗 登录请求地址:', `${apiConfig.baseUrl}/api/auth/login`);
      
      const response = await fetch(`${apiConfig.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // 保存用户信息和令牌到localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        // 触发登录成功事件，通知其他组件加载配置
        window.dispatchEvent(new CustomEvent('userLoggedIn', {
          detail: { user: data.user, token: data.token }
        }));
        
        // 显示登录成功提示
        setError('');
        setSuccessMessage('登录成功！正在加载配置...');
        
        // 延迟跳转到首页，给配置加载一些时间
        setTimeout(() => {
          setSuccessMessage('配置加载完成，正在跳转...');
          setTimeout(() => {
            router.push('/sora2');
          }, 1000);
        }, 2000);
      } else {
        setError(data.error || '登录失败');
      }
    } catch (err) {
      console.error('🔥 请求登录接口报错:', err);
      setError('网络错误：无法连接到服务器，请检查网络连接');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      {/* 视频背景 */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
        onError={(e) => {
          console.error('视频加载失败:', e);
          const video = e.target as HTMLVideoElement;
          video.style.display = 'none';
        }}
        onLoadedData={() => {
          console.log('视频加载完成');
        }}
      >
        <source src="/ai-background-video.mp4" type="video/mp4" />
        您的浏览器不支持视频标签。
      </video>
      
      {/* 半透明遮罩层 */}
      <div className="absolute inset-0 bg-black/40 z-10"></div>
      
      {/* 内容层 */}
      <div className="relative z-20 min-h-screen flex flex-col">
        {/* 标题部分 - 采用 WorkflowDashboardNew.tsx 的样式 */}
        <div className="text-center pt-12 pb-8">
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
            <p className="text-4xl lg:text-6xl text-white font-extrabold text-center drop-shadow-2xl"> Sora2视频生成 | 多模态AI对话</p>
          </div>
          
          {/* 灰色浮动分隔线效果 - 从WorkflowDashboardNew.tsx复制 */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-200 to-transparent h-8 lg:h-12 opacity-50 blur-sm"></div>
            <div className="border-b-2 border-gray-300 relative z-10"></div>
          </div>
        </div>
        
        {/* 登录表单部分 */}
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md w-full">
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8">
              {/* 登录头部 */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <i className="ri-user-line text-white text-2xl"></i>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">管理员登录</h1>
                <p className="text-gray-600">聚梦AI智能体</p>
              </div>

              {/* 错误提示 */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                  <div className="flex items-center">
                    <i className="ri-error-warning-line mr-2"></i>
                    {error}
                  </div>
                </div>
              )}

              {/* 登录表单 */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    用户名
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="ri-user-line text-gray-400"></i>
                    </div>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                      placeholder="请输入用户名"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    密码
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="ri-lock-line text-gray-400"></i>
                    </div>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                      placeholder="请输入密码"
                      required
                    />
                  </div>
                </div>

                {/* 登录按钮 - 改为青色白色文字 */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 text-white py-3 px-4 rounded-lg font-medium hover:from-cyan-600 hover:to-cyan-700 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                      登录中...
                    </div>
                  ) : (
                    '登录'
                  )}
                </button>
                
                {/* 成功提示 */}
                {successMessage && (
                  <div className="mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                    <div className="flex items-center">
                      <i className="ri-check-line mr-2"></i>
                      {successMessage}
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}