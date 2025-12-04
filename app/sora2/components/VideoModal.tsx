'use client';

import React from 'react';

interface VideoModalProps {
  show: boolean;
  videoUrl: string;
  prompt: string;
  aspectRatio: string;
  onClose: () => void;
}

export default function VideoModal({ show, videoUrl, prompt, aspectRatio, onClose }: VideoModalProps) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">视频预览</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <i className="ri-close-line text-xl"></i>
          </button>
        </div>

        {/* 视频内容 */}
        <div className="p-4">
          {/* 提示词 */}
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">生成提示词:</p>
            <p className="text-gray-900">{prompt}</p>
          </div>

          {/* 视频播放器 */}
          <div className="relative">
            <video
              controls
              className="w-full rounded-lg shadow-lg"
              style={{ aspectRatio: aspectRatio }}
            >
              <source src={videoUrl} type="video/mp4" />
              您的浏览器不支持视频播放
            </video>
          </div>

          {/* 操作按钮 */}
          <div className="flex items-center justify-between mt-4">
            <button
              onClick={() => {
                const link = document.createElement('a');
                link.href = videoUrl;
                link.download = `sora2-video-${Date.now()}.mp4`;
                link.click();
              }}
              className="bg-cyan-600 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 transition-colors flex items-center space-x-2"
            >
              <i className="ri-download-2-line"></i>
              <span>下载视频</span>
            </button>
            
            <button
              onClick={onClose}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}