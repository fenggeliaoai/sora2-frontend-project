'use client';

import React, { useState } from 'react';

interface VideoFormProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  model: string;
  setModel: (model: string) => void;
  size: string;
  setSize: (size: string) => void;
  seconds: string;
  setSeconds: (seconds: string) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  watermark: boolean;
  setWatermark: (watermark: boolean) => void;
  referenceImage: File | null;
  setReferenceImage: (file: File | null) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  onImageToPrompts: () => void;
  isAnalyzingImage: boolean;
}

export default function VideoForm({
  prompt,
  setPrompt,
  model,
  setModel,
  size,
  setSize,
  seconds,
  setSeconds,
  selectedLanguage,
  setSelectedLanguage,
  watermark,
  setWatermark,
  referenceImage,
  setReferenceImage,
  isGenerating,
  onGenerate,
  onImageToPrompts,
  isAnalyzingImage
}: VideoFormProps) {
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReferenceImage(file);
    }
  };

  const removeImage = () => {
    setReferenceImage(null);
  };

  const languageOptions = [
    { code: 'zh-CN', name: '中文' },
    { code: 'en', name: 'English' },
    { code: 'ja', name: '日本語' },
    { code: 'ko', name: '한국어' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'ru', name: 'Русский' },
  ];

  return (
    <div className="space-y-6">
      {/* 提示词输入 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          视频描述
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
          rows={4}
          placeholder="请详细描述您想要生成的视频内容..."
          maxLength={1000}
        />
        <div className="text-xs text-gray-500 mt-1 text-right">
          {prompt.length}/1000
        </div>
      </div>

      {/* 参考图片上传 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          参考图片（可选）
        </label>
        <div className="flex items-center space-x-4">
          {referenceImage ? (
            <div className="relative">
              <img
                src={URL.createObjectURL(referenceImage)}
                alt="参考图片"
                className="w-24 h-24 object-cover rounded-lg border-2 border-gray-300"
              />
              <button
                onClick={removeImage}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
              >
                ×
              </button>
            </div>
          ) : (
            <label className="flex items-center justify-center w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-cyan-500 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="text-center">
                <i className="ri-image-add-line text-2xl text-gray-400"></i>
              </div>
            </label>
          )}
          
          {referenceImage && (
            <button
              onClick={onImageToPrompts}
              disabled={isAnalyzingImage}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              {isAnalyzingImage ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>分析中...</span>
                </>
              ) : (
                <>
                  <i className="ri-magic-line"></i>
                  <span>生成提示词</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 模型选择 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          AI 模型
        </label>
        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
        >
          <option value="sora-2">Sora 2</option>
          <option value="sora-2-turbo">Sora 2 Turbo</option>
          <option value="sora-2-pro">Sora 2 Pro</option>
        </select>
      </div>

      {/* 视频参数 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            视频尺寸
          </label>
          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          >
            <option value="720x1280">720x1280 (9:16)</option>
            <option value="1280x720">1280x720 (16:9)</option>
            <option value="1024x1024">1024x1024 (1:1)</option>
            <option value="768x1024">768x1024 (3:4)</option>
            <option value="1024x768">1024x768 (4:3)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            视频时长
          </label>
          <select
            value={seconds}
            onChange={(e) => setSeconds(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          >
            <option value="5">5秒</option>
            <option value="10">10秒</option>
            <option value="15">15秒</option>
            <option value="20">20秒</option>
            <option value="30">30秒</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            输出语言
          </label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          >
            {languageOptions.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 水印选项 */}
      <div className="flex items-center space-x-3">
        <input
          type="checkbox"
          id="watermark"
          checked={watermark}
          onChange={(e) => setWatermark(e.target.checked)}
          className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500"
        />
        <label htmlFor="watermark" className="text-sm text-gray-700">
          添加水印
        </label>
      </div>

      {/* 生成按钮 */}
      <button
        onClick={onGenerate}
        disabled={isGenerating || !prompt.trim()}
        className="w-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white py-4 rounded-xl hover:from-cyan-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2 font-medium text-lg shadow-lg"
      >
        {isGenerating ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>正在生成视频...</span>
          </>
        ) : (
          <>
            <i className="ri-video-add-line text-xl"></i>
            <span>生成视频</span>
          </>
        )}
      </button>
    </div>
  );
}