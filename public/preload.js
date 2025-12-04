const { contextBridge, ipcRenderer } = require('electron');

// 为渲染进程暴露安全的API
contextBridge.exposeInMainWorld('electronAPI', {
  // 获取应用版本
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  // 获取平台信息
  getPlatform: () => ipcRenderer.invoke('get-platform'),
  
  // 平台信息
  platform: process.platform,
  
  // 是否为开发环境
  isDev: process.env.NODE_ENV === 'development'
});

// 移除不安全的API
delete window.require;
delete window.exports;
delete window.module;