const { app, ipcMain, dialog, BrowserWindow } = require('electron');
const { autoUpdater } = require('electron-updater');
const log = require('electron-log');

// 配置日志
autoUpdater.logger = log;
autoUpdater.logger.transports.file.level = 'info';
log.info('App starting...');

// 更新服务器URL (GitHub Releases)
autoUpdater.setFeedURL({
  provider: 'github',
  owner: 'your-github-username',
  repo: 'sora2-frontend-project',
  private: false
});

// 检查更新事件
autoUpdater.on('checking-for-update', () => {
  log.info('正在检查更新...');
  if (global.mainWindow) {
    global.mainWindow.webContents.send('update-status', { status: 'checking' });
  }
});

autoUpdater.on('update-available', (info) => {
  log.info('发现新版本:', info.version);
  if (global.mainWindow) {
    global.mainWindow.webContents.send('update-status', { 
      status: 'available', 
      version: info.version,
      releaseNotes: info.releaseNotes 
    });
  }
});

autoUpdater.on('update-not-available', (info) => {
  log.info('当前版本已是最新');
  if (global.mainWindow) {
    global.mainWindow.webContents.send('update-status', { status: 'up-to-date' });
  }
});

autoUpdater.on('error', (err) => {
  log.error('更新检查出错:', err);
  if (global.mainWindow) {
    global.mainWindow.webContents.send('update-status', { 
      status: 'error', 
      error: err.message 
    });
  }
});

autoUpdater.on('download-progress', (progressObj) => {
  let log_message = "下载速度: " + progressObj.bytesPerSecond;
  log_message = log_message + ' - 已下载: ' + progressObj.percent + '%';
  log_message = log_message + ' (' + progressObj.transferred + "/" + progressObj.total + ')';
  log.info(log_message);
  
  if (global.mainWindow) {
    global.mainWindow.webContents.send('update-progress', {
      percent: Math.round(progressObj.percent),
      bytesPerSecond: progressObj.bytesPerSecond,
      transferred: progressObj.transferred,
      total: progressObj.total
    });
  }
});

autoUpdater.on('update-downloaded', (info) => {
  log.info('更新下载完成');
  if (global.mainWindow) {
    global.mainWindow.webContents.send('update-status', { 
      status: 'downloaded' 
    });
  }
});

// IPC处理程序
ipcMain.handle('check-for-updates', async () => {
  try {
    autoUpdater.checkForUpdatesAndNotify();
    return { success: true };
  } catch (error) {
    log.error('检查更新失败:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('install-update', async () => {
  try {
    autoUpdater.quitAndInstall();
    return { success: true };
  } catch (error) {
    log.error('安装更新失败:', error);
    return { success: false, error: error.message };
  }
});

// 应用启动时检查更新
app.on('ready', () => {
  // 延迟5秒后检查更新，避免影响应用启动
  setTimeout(() => {
    if (process.env.NODE_ENV !== 'development') {
      autoUpdater.checkForUpdatesAndNotify();
    }
  }, 5000);
});

module.exports = {
  checkForUpdates: () => autoUpdater.checkForUpdatesAndNotify(),
  installUpdate: () => autoUpdater.quitAndInstall()
};