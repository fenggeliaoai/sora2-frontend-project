'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Task {
  id: string;
  prompt: string;
  prompt_summary?: string;
  status: string;
  progress: number;
  model: string;
  size: string;
  seconds: string;
  video_url?: string;
  error?: string;
  error_message?: string;
  created_at?: number;
  aspectRatio?: string;
}

interface TaskListProps {
  taskList: Task[];
  showVideoModal: boolean;
  videoUrl: string;
  currentVideoRatio: string;
  currentTaskPrompt: string;
  setShowVideoModal: (show: boolean) => void;
  setVideoUrl: (url: string) => void;
  setCurrentVideoRatio: (ratio: string) => void;
  setCurrentTaskPrompt: (prompt: string) => void;
}

export default function TaskList({
  taskList,
  showVideoModal,
  videoUrl,
  currentVideoRatio,
  currentTaskPrompt,
  setShowVideoModal,
  setVideoUrl,
  setCurrentVideoRatio,
  setCurrentTaskPrompt
}: TaskListProps) {
  const router = useRouter();
  
  console.log('🔍 TaskList组件渲染:', { taskListLength: taskList.length, failedTasks: taskList.filter(t => t.status === 'failed').length });

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'failed': return 'text-red-600 bg-red-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'failed': return '失败';
      case 'processing': return '处理中';
      case 'pending': return '等待中';
      default: return '未知';
    }
  };

  const openVideo = (videoUrl: string, prompt: string, aspectRatio: string) => {
    setVideoUrl(videoUrl);
    setCurrentTaskPrompt(prompt);
    setCurrentVideoRatio(aspectRatio);
    setShowVideoModal(true);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
        <i className="ri-history-line text-cyan-600 mr-2"></i>
        历史任务
      </h3>
      
      {taskList.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
          <i className="ri-video-off-line text-4xl text-gray-400 mb-4"></i>
          <p className="text-gray-600">暂无任务记录</p>
          <p className="text-sm text-gray-500 mt-2">创建您的第一个AI视频吧！</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {taskList.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 font-medium truncate">
                    {task.prompt_summary || task.prompt.substring(0, 50) + (task.prompt.length > 50 ? '...' : '')}
                  </p>
                  <div className="flex items-center flex-wrap gap-2 mt-1">
                    <p className="text-xs text-gray-500">
                      {task.model} • {task.size} • {task.seconds}秒
                    </p>
                    {task.status === 'failed' && (task.error_message || task.error) && (
                      <>
                        <span className="text-red-500">•</span>
                        <div className="flex items-center max-w-[180px] group relative">
                          <i className="ri-error-warning-line text-red-500 text-xs flex-shrink-0"></i>
                          <p className="text-xs text-red-600 truncate ml-1" title={task.error_message || task.error}>
                            {task.error_message || task.error}
                          </p>
                          
                          {/* 悬停时显示完整错误信息 */}
                          <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-10">
                            <div className="bg-gray-800 text-white text-xs rounded p-2 max-w-[300px] shadow-lg">
                              {task.error_message || task.error}
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  {task.created_at && (
                    <p className="text-xs text-gray-500 mt-1">
                      {formatTime(task.created_at)}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end space-y-1">
                  {/* 状态标签 */}
                  <div className="flex items-center space-x-2">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {getStatusText(task.status)}
                    </div>
                  </div>
                </div>
              </div>

              {/* 进度条 */}
              {(task.status === 'processing' || task.status === 'pending') && (
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>进度</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-cyan-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              
              {/* 操作按钮 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  {task.status === 'completed' && task.video_url && (
                    <button
                      onClick={() => openVideo(task.video_url, task.prompt, task.aspectRatio || '16/9')}
                      className="bg-cyan-600 text-white px-3 py-1.5 rounded-lg hover:bg-cyan-700 transition-colors flex items-center space-x-1 text-sm"
                    >
                      <i className="ri-play-circle-line"></i>
                      <span>播放</span>
                    </button>
                  )}
                  {task.status === 'completed' && (
                    <button
                      onClick={() => {
                        if (task.video_url) {
                          const link = document.createElement('a');
                          link.href = task.video_url;
                          link.download = `sora2-video-${task.id.substring(0, 8)}.mp4`;
                          link.click();
                        }
                      }}
                      className="bg-gray-600 text-white px-3 py-1.5 rounded-lg hover:bg-gray-700 transition-colors flex items-center space-x-1 text-sm"
                    >
                      <i className="ri-download-2-line"></i>
                      <span>下载</span>
                    </button>
                  )}
                  {task.status === 'failed' && (
                    <button
                      onClick={() => {
                        // 重新生成功能
                        router.push('/sora2');
                      }}
                      className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1 text-sm"
                    >
                      <i className="ri-refresh-line"></i>
                      <span>重试</span>
                    </button>
                  )}
                </div>
                <div className="text-xs text-gray-500">
                  {task.id.substring(0, 8)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}