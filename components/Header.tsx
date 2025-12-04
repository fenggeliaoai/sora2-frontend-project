
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// TypeScript 接口定义
interface UserInfo {
  id: string;
  username: string;
  email: string;
  role?: string;
  [key: string]: any;
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // 检查登录状态
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      setIsLoggedIn(true);
      try {
        setUserInfo(JSON.parse(user));
      } catch (e) {
        console.error('解析用户信息失败:', e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUserInfo(null);
    setShowUserMenu(false);
    router.push('/');
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isMenuOpen || showUserMenu
        ? 'bg-black/90 backdrop-blur-xl border-b border-white/10'
        : 'bg-black/60 backdrop-blur-xl border-b border-white/5'
    }`}>
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <div className="relative">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-600 to-red-600 rounded-lg flex items-center justify-center">
                <i className="ri-video-line text-white text-lg"></i>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-orange-600 to-red-600 rounded-lg blur-lg opacity-50 animate-pulse"></div>
            </div>
            <span className="font-['Pacifico'] text-xl text-white">智链 SmartLink</span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-white/80 hover:text-white transition-colors font-medium relative group">
              首页
              <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            
            <Link href="/tools/dify-chat" className="text-white/80 hover:text-white transition-colors font-medium relative group">
              AI智能员工
              <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            
            <Link href="/workflow" className="text-white/80 hover:text-white transition-colors font-medium relative group">
              工作流
              <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            
            <div 
              className="relative group"
              onMouseEnter={() => setIsToolsOpen(true)}
              onMouseLeave={() => setIsToolsOpen(false)}
            >
              <button
                className="flex items-center space-x-1 text-white/80 hover:text-white transition-colors font-medium cursor-pointer"
                onClick={() => setIsToolsOpen(!isToolsOpen)}
              >
                <span>工具箱</span>
                <i className={`ri-arrow-down-s-line transition-transform ${isToolsOpen ? 'rotate-180' : ''}`}></i>
              </button>
              
              {isToolsOpen && (
                <div className="absolute top-full left-0 pt-1 z-50">
                  <div className="w-48 bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-lg shadow-xl py-2">
                    <Link href="/tools/copywriting" className="flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-blue-400 transition-colors">
                      <i className="ri-edit-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                      <span>智能文案</span>
                    </Link>
                    <Link href="/tools/tts" className="flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-blue-400 transition-colors">
                      <i className="ri-mic-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                      <span>语音合成</span>
                    </Link>
                    <Link href="/tools/digital-human" className="flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-blue-400 transition-colors">
                      <i className="ri-user-3-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                      <span>数字人合成</span>
                    </Link>
                    <Link href="/tools/editing" className="flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-blue-400 transition-colors">
                      <i className="ri-scissors-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                      <span>智能剪辑</span>
                    </Link>
                    <Link href="/tools/publishing" className="flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-blue-400 transition-colors">
                      <i className="ri-share-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                      <span>多平台发布</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link href="/pricing" className="text-white/80 hover:text-white transition-colors font-medium relative group">
              价格
              <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
            </Link>
            
            {isLoggedIn && userInfo?.role === 'admin' && (
              <Link href="/users" className="text-white/80 hover:text-white transition-colors font-medium relative group">
                用户管理
                <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 text-gray-200 hover:text-white transition-colors"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <i className="ri-user-line text-white text-sm"></i>
                  </div>
                  <span>{userInfo?.username || '用户'}</span>
                  <i className={`ri-arrow-down-s-line transition-transform ${showUserMenu ? 'rotate-180' : ''}`}></i>
                </button>
                
                {showUserMenu && (
                  <div className="absolute top-full right-0 pt-1 z-50">
                    <div className="w-48 bg-gray-900/95 backdrop-blur-xl border border-white/10 rounded-lg shadow-xl py-2">
                      <Link href="/profile" className="flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-blue-400 transition-colors">
                        <i className="ri-user-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                        <span>个人资料</span>
                      </Link>
                      {userInfo?.role === 'admin' && (
                        <Link href="/users" className="flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-blue-400 transition-colors">
                          <i className="ri-settings-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                          <span>用户管理</span>
                        </Link>
                      )}
                      <hr className="my-2 border-gray-600" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-3 text-gray-100 hover:bg-gray-700 hover:text-red-400 transition-colors text-left"
                      >
                        <i className="ri-logout-box-line w-5 h-5 mr-3 flex items-center justify-center"></i>
                        <span>退出登录</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="text-gray-200 hover:text-white transition-colors">
                  Login
                </Link>
                <Link href="/register" className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-2 rounded-full hover:shadow-lg transition-all whitespace-nowrap shadow-lg shadow-orange-600/30 hover:shadow-orange-500/50 hover:scale-105">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden w-6 h-6 flex items-center justify-center"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <i className={`ri-${isMenuOpen ? 'close' : 'menu'}-line text-xl text-white`}></i>
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t border-white/10 glass-effect rounded-b-xl">
            <div className="flex flex-col space-y-4">
              <Link href="/tools/dify-chat" className="text-gray-200 hover:text-white transition-colors">
                AI智能员工
              </Link>
              <Link href="/workflow" className="text-gray-200 hover:text-white transition-colors">
                工作流
              </Link>
              <Link href="/tools/copywriting" className="text-gray-200 hover:text-white transition-colors">
                智能文案
              </Link>
              <Link href="/tools/tts" className="text-gray-200 hover:text-white transition-colors">
                语音合成
              </Link>
              <Link href="/tools/digital-human" className="text-gray-200 hover:text-white transition-colors">
                数字人合成
              </Link>
              <Link href="/tools/editing" className="text-gray-200 hover:text-white transition-colors">
                智能剪辑
              </Link>
              <Link href="/tools/publishing" className="text-gray-200 hover:text-white transition-colors">
                多平台发布
              </Link>
              <Link href="/pricing" className="text-gray-200 hover:text-white transition-colors">
                价格
              </Link>
              <div className="flex items-center space-x-4 pt-4 border-t border-gray-600">
                {isLoggedIn ? (
                  <>
                    <Link href="/profile" className="text-gray-200 hover:text-white transition-colors">
                      个人资料
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="text-gray-200 hover:text-red-400 transition-colors"
                    >
                      退出登录
                    </button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="text-gray-200 hover:text-white transition-colors">
                      Login
                    </Link>
                    <Link href="/register" className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-2 rounded-full hover:shadow-lg transition-all whitespace-nowrap shadow-lg shadow-orange-600/30 hover:shadow-orange-500/50 hover:scale-105">
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

      {/* 导航栏光效 */}
      {(isMenuOpen || showUserMenu) && (
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/30 to-transparent"></div>
      )}
      </div>
    </header>
  );
}
