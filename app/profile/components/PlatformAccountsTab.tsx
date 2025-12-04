'use client';

import { useState, useEffect } from 'react';
import { useServiceUrl } from '../../../utils/configContext';
import { getEffectiveApiConfigSync } from '../../../utils/localConfig';

interface Account {
  id: string;
  account_id: string;
  username: string;
  type: number;
  status: number;
  created_at: string;
  uid: string;
  supported_platforms?: string;
}

interface PlatformAccountsTabProps {
  // 接口保留，移除不需要的props
}

export default function PlatformAccountsTab() {
  const mainApiUrl = useServiceUrl('main_api');
  
  // 获取本地API配置
  const getLocalApiUrl = () => {
    const localConfig = getEffectiveApiConfigSync();
    return localConfig.baseUrl;
  };
  
  // 获取最终API地址，优先使用配置文件
  const getApiUrl = () => {
    const localUrl = getLocalApiUrl();
    return localUrl || mainApiUrl;
  };
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [syncMessage, setSyncMessage] = useState<{type: 'success' | 'error', text: string} | null>(null);

  const platformConfig = {
    1: {
      name: '抖音',
      icon: '🎵',
      color: 'from-blue-500 to-purple-600',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      borderColor: 'border-blue-300',
      badgeColor: 'bg-red-100 text-red-800'
    },
    2: {
      name: '视频号',
      icon: '💬',
      color: 'from-blue-500 to-purple-600',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      borderColor: 'border-blue-300',
      badgeColor: 'bg-green-100 text-green-800'
    },
    3: {
      name: '小红书',
      icon: '📚',
      color: 'from-blue-500 to-purple-600',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      borderColor: 'border-blue-300',
      badgeColor: 'bg-pink-100 text-pink-800'
    },
    4: {
      name: '快手',
      icon: '⚡',
      color: 'from-blue-500 to-purple-600',
      bgColor: 'bg-white',
      textColor: 'text-gray-700',
      borderColor: 'border-blue-300',
      badgeColor: 'bg-orange-100 text-orange-800'
    }
  };

  // 获取账户列表
  const fetchAccounts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('未找到认证token');
      }

      console.log('请求账号列表接口！');
      // 使用配置的API地址
      let url = `${getApiUrl()}/api/accounts`;
      if (selectedPlatform !== 'all') {
        url += `?platform_type=${selectedPlatform}`;
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('获取账户列表:', data);
      if (data.success) {
        setAccounts(data.data || []);
      } else {
        throw new Error(data.error || '获取账户列表失败');
      }
    } catch (err) {
      console.error('获取账户列表失败:', err);
      setError(err instanceof Error ? err.message : '获取账户列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 同步比特浏览器账户
  const syncBitBrowserAccounts = async () => {
    try {
      setSyncing(true);
      setError(null);
      setSyncMessage(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('未找到认证token');
      }

      // 使用配置的API地址
      const syncUrl = `${getApiUrl()}/api/bitbrowser/sync`;

      const response = await fetch(syncUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.success) {
        setSyncMessage({
          type: 'success',
          text: `同步成功！${data.message}`
        });
        // 同步完成后重新获取账户列表
        fetchAccounts();
        
        // 3秒后自动清除提示信息
        setTimeout(() => setSyncMessage(null), 3000);
      } else {
        throw new Error(data.error || '同步失败');
      }
    } catch (err) {
      console.error('同步比特浏览器账户失败:', err);
      const errorMessage = err instanceof Error ? err.message : '同步失败';
      setSyncMessage({
        type: 'error',
        text: errorMessage
      });
      
      // 5秒后自动清除错误信息
      setTimeout(() => setSyncMessage(null), 5000);
    } finally {
      setSyncing(false);
    }
  };

  // 删除账户
  const deleteAccount = async (accountId: string) => {
    try {
      setDeleting(accountId);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('未找到认证token');
      }

      // 使用配置的API地址
      const deleteUrl = `${getApiUrl()}/api/accounts/${accountId}`;

      const response = await fetch(deleteUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.success) {
        // 删除成功后重新获取账户列表
        fetchAccounts();
      } else {
        throw new Error(data.error || '删除失败');
      }
    } catch (err) {
      console.error('删除账户失败:', err);
      setError(err instanceof Error ? err.message : '删除失败');
    } finally {
      setDeleting(null);
    }
  };

  // 格式化时间
  const formatTime = (timeStr: string) => {
    try {
      const date = new Date(timeStr);
      return date.toLocaleString('zh-CN');
    } catch {
      return timeStr || '--';
    }
  };

  // 获取平台配置
  const getPlatformConfig = (type: number) => {
    return platformConfig[type as keyof typeof platformConfig] || {
      name: `平台${type}`,
      icon: '🔗',
      color: 'from-gray-500 to-gray-600',
      bgColor: 'bg-gray-50',
      textColor: 'text-gray-700',
      borderColor: 'border-gray-200',
      badgeColor: 'bg-gray-100 text-gray-800'
    };
  };

  // 获取账户统计
  const getAccountStats = () => {
    const stats = {
      total: accounts.length,
      active: accounts.filter(acc => acc.status === 1).length,
      platforms: {} as Record<number, number>
    };
    
    accounts.forEach(acc => {
      stats.platforms[acc.type] = (stats.platforms[acc.type] || 0) + 1;
    });
    
    return stats;
  };

  useEffect(() => {
    fetchAccounts();
  }, []); // 空依赖数组，只在组件挂载时执行一次

  const stats = getAccountStats();

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* 操作栏 */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* 筛选器 */}
          <div className="flex items-center space-x-4">
            <label className="text-sm font-semibold text-gray-700">筛选平台:</label>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white shadow-sm"
            >
              <option value="all">🌐 全部平台</option>
              <option value="1">🎵 抖音</option>
              <option value="2">💬 视频号</option>
              <option value="3">📚 小红书</option>
              <option value="4">⚡ 快手</option>
            </select>
            <button
              onClick={fetchAccounts}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 shadow-sm transition-colors"
            >
              <i className="ri-refresh-line mr-2"></i>
              刷新
            </button>
          </div>

          {/* 同步按钮 */}
          <button
            onClick={syncBitBrowserAccounts}
            disabled={syncing}
            className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105"
          >
            {syncing ? (
              <>
                <div className="animate-spin -ml-1 mr-3 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                同步中...
              </>
            ) : (
              <>
                <i className="ri-refresh-line mr-2"></i>
                同步比特浏览器账户
              </>
            )}
          </button>
        </div>
      </div>

      {/* 同步状态提示 */}
      {syncMessage && (
        <div className={`rounded-xl border p-4 ${
          syncMessage.type === 'success' 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center">
            <div className="flex-shrink-0">
              {syncMessage.type === 'success' ? (
                <i className="ri-check-circle-line h-5 w-5 text-green-400"></i>
              ) : (
                <i className="ri-error-warning-line h-5 w-5 text-red-400"></i>
              )}
            </div>
            <div className="ml-3">
              <p className={`text-sm font-medium ${
                syncMessage.type === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {syncMessage.text}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 错误提示 */}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <i className="ri-error-warning-line h-6 w-6 text-red-400"></i>
            </div>
            <div className="ml-3">
              <h3 className="text-lg font-semibold text-red-800">
                加载失败
              </h3>
              <div className="mt-2 text-sm text-red-700">
                {error}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 账户网格 */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="relative">
            <div className="animate-spin h-16 w-16 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl">⚡</span>
            </div>
          </div>
          <p className="mt-4 text-lg text-gray-600 font-medium">加载账户数据中...</p>
        </div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full mb-6">
            <span className="text-4xl">😴</span>
          </div>
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">暂无账户数据</h3>
          <p className="text-lg text-gray-500 mb-8 max-w-md mx-auto">
            {selectedPlatform === 'all' 
              ? '您还没有任何平台账户，点击下方按钮开始同步' 
              : `您还没有${platformConfig[parseInt(selectedPlatform) as keyof typeof platformConfig]?.name}账户`
            }
          </p>
          <button
            onClick={syncBitBrowserAccounts}
            disabled={syncing}
            className="inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-xl shadow-lg text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all transform hover:scale-105"
          >
            <span className="text-2xl mr-3">🚀</span>
            开始同步账户
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => {
            const platformConf = getPlatformConfig(account.type);
            
            return (
              <div
                key={account.id}
                className={`relative overflow-hidden rounded-xl border-2 ${platformConf.borderColor} ${platformConf.bgColor} p-6 transition-all duration-300 hover:shadow-xl hover:scale-105 hover:-translate-y-1 group`}
              >
                {/* 状态指示器 */}
                <div className="absolute top-4 right-4">
                  <div className={`w-3 h-3 rounded-full ${account.status === 1 ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}></div>
                </div>

                {/* 平台图标和名称 */}
                <div className="flex items-center mb-4">
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${platformConf.color} flex items-center justify-center text-white text-xl shadow-lg`}>
                    {platformConf.icon}
                  </div>
                  <div className="ml-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${platformConf.badgeColor}`}>
                      {platformConf.name}
                    </span>
                  </div>
                </div>

                {/* 账户信息 */}
                <div className="space-y-3">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                      {account.username || '未命名账户'}
                    </h4>
                    <p className="text-sm text-gray-500 truncate">
                      ID: {account.account_id}
                    </p>
                  </div>

                  <div className="flex items-center text-sm text-gray-600">
                    <i className="ri-time-line mr-2"></i>
                    <span>{formatTime(account.created_at)}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${account.status === 1 ? 'bg-green-400' : 'bg-red-400'}`}></div>
                      <span className={`text-sm font-medium ${account.status === 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {account.status === 1 ? '正常运行' : '已停用'}
                      </span>
                    </div>
                    
                    {/* 删除按钮 */}
                    <button
                      onClick={() => deleteAccount(account.id)}
                      disabled={deleting === account.id}
                      className="relative z-10 inline-flex items-center px-2 py-1 text-xs font-medium rounded border border-red-300 text-red-600 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      title="删除账户"
                      style={{ pointerEvents: 'auto' }}
                    >
                      {deleting === account.id ? (
                        <div className="animate-spin h-3 w-3 border border-red-600 border-t-transparent rounded-full"></div>
                      ) : (
                        <span className="text-red-600">🗑️</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* 装饰元素 */}
                <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-white/20 rounded-full transform rotate-45 group-hover:scale-110 transition-transform pointer-events-none"></div>
              </div>
            );
          })}
        </div>
      )}

      {/* 底部信息 */}
      {accounts.length > 0 && (
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <i className="ri-database-line mr-2"></i>
                共 {accounts.length} 个账户
              </span>
              {selectedPlatform !== 'all' && (
                <span className="flex items-center">
                  <span className="mr-2">{platformConfig[parseInt(selectedPlatform) as keyof typeof platformConfig]?.icon}</span>
                  {platformConfig[parseInt(selectedPlatform) as keyof typeof platformConfig]?.name}平台
                </span>
              )}
            </div>
            <div className="flex items-center mt-2 md:mt-0">
              <i className="ri-refresh-line mr-2"></i>
              最后更新: {new Date().toLocaleString('zh-CN')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}