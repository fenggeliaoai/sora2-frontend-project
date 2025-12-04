const { app, ipcMain, dialog } = require('electron');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// 本地更新服务器配置
const UPDATE_SERVER = {
  host: 'your-server.com', // 你的服务器域名
  port: 443, // HTTPS端口
  path: '/updates', // 更新文件路径
  protocol: 'https' // 或 'http'
};

// 检查更新
function checkForUpdates() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: UPDATE_SERVER.host,
      port: UPDATE_SERVER.port,
      path: `${UPDATE_SERVER.path}/version.json`,
      method: 'GET',
      headers: {
        'User-Agent': `Sora2-App/${app.getVersion()}`
      }
    };

    const req = UPDATE_SERVER.protocol === 'https' ? https.request(options) : http.request(options);
    
    req.on('response', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const updateInfo = JSON.parse(data);
          resolve(updateInfo);
        } catch (error) {
          reject(error);
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

// 下载更新包
function downloadUpdate(url, filePath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filePath);
    const request = url.startsWith('https') ? https.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }) : http.get(url, (response) => {
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    });

    request.on('error', reject);
  });
}

// IPC处理程序
ipcMain.handle('check-updates-local', async () => {
  try {
    const currentVersion = app.getVersion();
    const updateInfo = await checkForUpdates();
    
    const hasUpdate = updateInfo.version > currentVersion;
    
    return {
      hasUpdate,
      currentVersion,
      latestVersion: updateInfo.version,
      downloadUrl: updateInfo.downloadUrl,
      releaseNotes: updateInfo.releaseNotes
    };
  } catch (error) {
    console.error('检查更新失败:', error);
    return { hasUpdate: false, error: error.message };
  }
});

ipcMain.handle('download-update-local', async (event, downloadUrl) => {
  try {
    const tempDir = app.getPath('temp');
    const fileName = `sora2-update-${Date.now()}.exe`;
    const filePath = path.join(tempDir, fileName);
    
    await downloadUpdate(downloadUrl, filePath);
    
    return {
      success: true,
      filePath
    };
  } catch (error) {
    console.error('下载更新失败:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('install-update-local', async (event, filePath) => {
  try {
    // 使用spawn执行安装程序并退出当前应用
    const { spawn } = require('child_process');
    
    spawn(filePath, ['/S'], { 
      detached: true,
      stdio: 'ignore'
    }).unref();
    
    // 退出当前应用
    app.quit();
    
    return { success: true };
  } catch (error) {
    console.error('安装更新失败:', error);
    return { success: false, error: error.message };
  }
});

// 应用启动时检查更新
app.on('ready', () => {
  setTimeout(async () => {
    if (process.env.NODE_ENV !== 'development') {
      const update = await checkForUpdates();
      if (update.version > app.getVersion()) {
        console.log('发现新版本:', update.version);
        // 可以在这里显示通知
      }
    }
  }, 5000);
});

module.exports = {
  checkForUpdates,
  downloadUpdate
};