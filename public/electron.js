const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const url = require('url');
const { spawn } = require('child_process');

const isDev = !app.isPackaged;

// 导入更新模块
require('./updater.js');

// 添加日志功能
function logToFile(message, type = 'SORA2') {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${type}] ${message}\n`;
  
  // 输出到控制台
  console.log(`[${type}] ${message}`);
  
  // 尝试写入日志文件
  try {
    const logPath = path.join(app.getPath('userData'), 'sora2-app.log');
    fs.appendFileSync(logPath, logMessage);
  } catch (error) {
    console.error('无法写入日志文件:', error);
  }
}

// 保持窗口对象的全局引用
let mainWindow;
let server;
let nodeServerProcess;

// 设置全局mainWindow供更新模块使用
global.mainWindow = null;

// 简化：直接启动静态文件服务器
function startStaticServer() {
  logToFile('🚀 启动静态文件服务器');
  
  const isPackaged = app.isPackaged;
  let outDir;
  
  if (isPackaged) {
    // 打包后，优先查找以下几个可能的out目录位置
    const possiblePaths = [
      path.join(__dirname, '../out'),                        // 相对路径
      path.join(process.resourcesPath, 'out'),           // resources目录
      path.join(__dirname, 'out'),                        // electron目录内
      path.join(process.resourcesPath, 'app/out'),        // app/resources下
    ];
    
    logToFile('🔍 检查可能的out目录路径:');
    for (const testPath of possiblePaths) {
      logToFile(`  - 检查: ${testPath}`);
      if (fs.existsSync(testPath)) {
        outDir = testPath;
        logToFile(`✅ 找到out目录: ${outDir}`);
        break;
      }
    }
    
    if (!outDir) {
      logToFile('❌ 未找到out目录，使用默认路径');
      outDir = path.join(process.resourcesPath, 'out');
    }
  } else {
    // 开发环境，out目录在项目根目录下
    outDir = path.join(__dirname, '../out');
    logToFile(`🔧 开发环境，out目录: ${outDir}`);
  }
  
  logToFile(`📁 最终out目录: ${outDir}`);
  
  if (!fs.existsSync(outDir)) {
    logToFile(`❌ out目录不存在: ${outDir}`);
    throw new Error(`静态文件目录不存在: ${outDir}`);
  }
  
  // 列出out目录内容用于调试
  try {
    const files = fs.readdirSync(outDir);
    logToFile(`📂 out目录内容: ${files.slice(0, 10).join(', ')}`);
    const hasIndex = files.includes('index.html');
    logToFile(`📄 index.html存在: ${hasIndex}`);
  } catch (error) {
    logToFile(`❌ 无法读取out目录: ${error.message}`);
  }
  
  // 创建简单的HTTP服务器
  const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    let pathname = parsedUrl.pathname;
    
    // 解码URL编码的字符（特别是中文字符）
    try {
      pathname = decodeURIComponent(pathname);
    } catch (error) {
      logToFile(`⚠️ URL解码失败，使用原始路径: ${error.message}`);
    }
    
    logToFile(`🔍 请求: ${req.url}`);
    logToFile(`🔍 解码后路径: ${pathname}`);
    
    // 检查是否是静态资源
    const ext = path.extname(pathname);
    const isStaticFile = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.mp4', '.woff', '.woff2', '.ttf', '.json'].includes(ext);
    
    // 特殊处理：如果请求已经以.html结尾，直接使用
    if (ext === '.html') {
      logToFile(`📄 直接使用HTML文件: ${pathname}`);
    } else if (!isStaticFile && pathname !== '/favicon.ico') {
      // 对于非静态资源且不是.html文件，按照优先级检查文件
      const possiblePaths = [
        path.join(outDir, pathname + '.html'),        // /login.html
        path.join(outDir, pathname, 'index.html'),   // /login/index.html
        path.join(outDir, pathname, 'page.html')      // /login/page.html (有些框架的命名)
      ];
      
      let foundPath = null;
      for (const possiblePath of possiblePaths) {
        if (fs.existsSync(possiblePath)) {
          foundPath = possiblePath;
          logToFile(`✅ 找到HTML文件: ${possiblePath}`);
          break;
        }
      }
      
      if (foundPath) {
        // 如果找到对应的HTML文件，使用相对路径
        const relativePath = path.relative(outDir, foundPath);
        pathname = '/' + relativePath.replace(/\\/g, '/');
        logToFile(`📄 使用HTML文件: ${pathname}`);
      } else {
        // 否则使用index.html进行客户端路由
        pathname = '/index.html';
        logToFile(`🔄 使用客户端路由: ${pathname}`);
      }
    }
    
    // 构建文件路径
    const filePath = path.join(outDir, pathname);
    
    // 设置Content-Type
    let contentType = 'text/html';
    switch (ext) {
      case '.js': contentType = 'text/javascript'; break;
      case '.css': contentType = 'text/css'; break;
      case '.json': contentType = 'application/json'; break;
      case '.png': contentType = 'image/png'; break;
      case '.jpg': case '.jpeg': contentType = 'image/jpeg'; break;
      case '.gif': contentType = 'image/gif'; break;
      case '.svg': contentType = 'image/svg+xml'; break;
      case '.ico': contentType = 'image/x-icon'; break;
      case '.mp4': contentType = 'video/mp4'; break;
    }
    
    // 读取文件
    fs.readFile(filePath, (err, content) => {
      if (err) {
        logToFile(`❌ 404: ${pathname}`);
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 Not Found</h1><p>Sora2 Static Server</p>');
      } else {
        logToFile(`✅ 200: ${pathname}`);
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });
  
  return server;
}

function createStaticServer() {
  // 回退方案：静态文件服务器（不包含 API）
  const isPackaged = app.isPackaged;
  let outDir;
  
  if (isPackaged) {
    // 打包后，优先查找以下几个可能的out目录位置
    const possiblePaths = [
      path.join(__dirname, 'out'),                        // 在electron目录内（asar包中）
      path.join(process.resourcesPath, 'out'),           // 在resources目录
      path.join(__dirname, '..', 'out'),                  // 相对路径到项目根目录
      path.join(process.resourcesPath, 'app', 'out'),    // 在app/resources下
    ];
    
    for (const testPath of possiblePaths) {
      if (fs.existsSync(testPath)) {
        outDir = testPath;
        break;
      }
    }
    
    if (!outDir) {
      // 如果都找不到，使用默认路径
      outDir = path.join(process.resourcesPath, 'out');
    }
  } else {
    // 开发环境，out目录在项目根目录下
    outDir = path.join(__dirname, '../out');
  }
  
  logToFile(`📁 静态服务 outDir: ${outDir}`);
  logToFile(`📦 isPackaged: ${isPackaged}`);
  
  const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    let pathname = parsedUrl.pathname;
    
    logToFile(`🔍 静态服务请求: ${req.url} -> ${pathname}`);
    
    // 处理根路径
    if (pathname === '/') {
      pathname = '/index.html';
    }
    
    // 构建文件路径
    const filePath = path.join(outDir, pathname);
    
    // 获取文件扩展名来设置Content-Type
    const ext = path.extname(filePath);
    let contentType = 'text/html';
    
    switch (ext) {
      case '.js':
        contentType = 'text/javascript';
        break;
      case '.css':
        contentType = 'text/css';
        break;
      case '.json':
        contentType = 'application/json';
        break;
      case '.png':
        contentType = 'image/png';
        break;
      case '.jpg':
      case '.jpeg':
        contentType = 'image/jpeg';
        break;
      case '.gif':
        contentType = 'image/gif';
        break;
      case '.svg':
        contentType = 'image/svg+xml';
        break;
      case '.ico':
        contentType = 'image/x-icon';
        break;
      case '.woff':
        contentType = 'font/woff';
        break;
      case '.woff2':
        contentType = 'font/woff2';
        break;
    }
    
    // 读取文件
    fs.readFile(filePath, (err, content) => {
      if (err) {
        if (err.code === 'ENOENT') {
          // 文件不存在，尝试返回index.html（SPA路由）
          fs.readFile(path.join(outDir, 'index.html'), (indexErr, indexContent) => {
            if (indexErr) {
              res.writeHead(404, { 'Content-Type': 'text/html' });
              res.end('<h1>404 Not Found</h1>');
            } else {
              res.writeHead(200, { 'Content-Type': 'text/html' });
              res.end(indexContent);
            }
          });
        } else {
          res.writeHead(500, { 'Content-Type': 'text/html' });
          res.end('<h1>500 Server Error</h1>');
        }
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });
  
  return server;
}

function createWindow() {
  logToFile('🪟 开始创建应用窗口');
  
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../public/logo.ico'),
    show: false, // 先不显示，等页面加载完再显示
    titleBarStyle: 'default'
  });
  
  logToFile('✅ 窗口创建成功');

  // 加载应用
  let startUrl;
  
  if (isDev) {
    startUrl = 'http://localhost:3000';
    logToFile(`🔧 开发模式，加载URL: ${startUrl}`);
    mainWindow.loadURL(startUrl);
  } else {
    // 生产环境：启动静态文件服务器
    logToFile('📦 生产模式，启动静态文件服务器');
    
    try {
      server = startStaticServer();
      const port = 3001;
      
      server.listen(port, 'localhost', () => {
        startUrl = `http://localhost:${port}`;
        logToFile(`✅ 静态服务器启动成功: ${startUrl}`);
        
        // 等待服务器完全启动后加载页面
        setTimeout(() => {
          logToFile(`🌐 加载URL: ${startUrl}`);
          mainWindow.loadURL(startUrl).catch(err => {
            logToFile(`❌ 加载URL失败: ${err.message}`);
            showDiagnosticPage(err, startUrl);
          });
        }, 500);
      });
      
      server.on('error', (err) => {
        logToFile(`💥 静态服务器启动失败: ${err.message}`);
        showDiagnosticPage(err, null);
      });
      
    } catch (error) {
      logToFile(`💥 创建静态服务器失败: ${error.message}`);
      showDiagnosticPage(error, null);
    }
  }
  
  // 显示诊断页面
  function showDiagnosticPage(error, serverUrl) {
    logToFile('🔍 显示诊断页面');
    
    const diagnosticHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Sora2 应用诊断</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; text-align: center; background: #f5f5f5; }
          .container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .error { color: #e74c3c; }
          .info { color: #3498db; }
          .success { color: #27ae60; }
          .warning { color: #f39c12; }
          button { padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; margin: 5px; }
          button:hover { background: #2980b9; }
          .log { background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 4px; padding: 15px; text-align: left; font-family: monospace; font-size: 12px; max-height: 300px; overflow-y: auto; }
        </style>
      </head>
      <body>
        <div class="container">
          <h2 class="warning">Sora2 应用启动诊断</h2>
          <p class="info"><strong>错误信息:</strong> ${error.message}</p>
          <p class="info"><strong>服务器地址:</strong> ${serverUrl || '未启动'}</p>
          <p class="info"><strong>当前时间:</strong> ${new Date().toLocaleString()}</p>
          <p class="info"><strong>用户数据目录:</strong> ${app.getPath('userData')}</p>
          <p class="info"><strong>日志文件:</strong> ${path.join(app.getPath('userData'), 'sora2-app.log')}</p>
          
          <div style="margin-top: 20px;">
            <button onclick="location.reload()">🔄 刷新页面</button>
            <button onclick="openLogs()">📋 查看日志</button>
            <button onclick="openDevTools()">🔧 开发者工具</button>
            <button onclick="retryStart()">🚀 重试启动</button>
          </div>
          
          <div class="log" id="logContent" style="display: none;">
            <p>正在加载日志...</p>
          </div>
        </div>
        
        <script>
          function openLogs() {
            const logDiv = document.getElementById('logContent');
            logDiv.style.display = logDiv.style.display === 'none' ? 'block' : 'none';
            if (logDiv.style.display === 'block') {
              logDiv.innerHTML = '<p>请查看日志文件: ${path.join(app.getPath('userData'), 'sora2-app.log').replace(/\\/g, '\\\\')}</p>';
            }
          }
          
          function openDevTools() {
            // 在 Electron 环境中打开开发者工具
            if (typeof require !== 'undefined') {
              require('electron').remote.getCurrentWebContents().openDevTools();
            } else {
              alert('开发者工具仅在 Electron 环境中可用');
            }
          }
          
          function retryStart() {
            location.reload();
          }
          
          // 自动重试机制
          setTimeout(() => {
            console.log('尝试重新加载页面...');
            location.reload();
          }, 5000);
        </script>
      </body>
      </html>
    `;
    
    // 确保窗口显示
    if (!mainWindow.isVisible()) {
      mainWindow.show();
    }
    
    mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(diagnosticHtml)}`);
    logToFile('✅ 诊断页面已加载');
  }

  // 页面加载完成后显示窗口
  mainWindow.once('ready-to-show', () => {
    logToFile('🖼️ 窗口准备显示');
    mainWindow.show();
    logToFile('✅ 窗口已显示');
    
    // 设置全局mainWindow供更新模块使用
    global.mainWindow = mainWindow;
    
    // 开发模式下打开开发者工具
    if (isDev) {
      mainWindow.webContents.openDevTools();
    }
  });
  
  // 添加加载失败的错误处理
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    logToFile(`❌ 页面加载失败: ${errorCode} - ${errorDescription}`);
    logToFile(`🔍 失败的URL: ${validatedURL}`);
    
    // 即使加载失败也要显示窗口
    if (!mainWindow.isVisible()) {
      mainWindow.show();
    }
  });
  
  // 添加加载完成的日志
  mainWindow.webContents.on('did-finish-load', () => {
    logToFile('✅ 页面加载完成');
  });

  // 处理窗口关闭
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 拦截新窗口打开，使用默认浏览器
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // 设置菜单
  createMenu();
}

function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '退出',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: '重做', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
        { type: 'separator' },
        { label: '剪切', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: '复制', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: '粘贴', accelerator: 'CmdOrCtrl+V', role: 'paste' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { label: '重新加载', accelerator: 'CmdOrCtrl+R', role: 'reload' },
        { label: '强制重新加载', accelerator: 'CmdOrCtrl+Shift+R', role: 'forceReload' },
        { label: '开发者工具', accelerator: 'F12', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: '实际大小', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
        { label: '放大', accelerator: 'CmdOrCtrl+Plus', role: 'zoomIn' },
        { label: '缩小', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
        { type: 'separator' },
        { label: '全屏', accelerator: 'F11', role: 'togglefullscreen' }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            shell.openExternal('https://github.com/your-repo');
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// Electron应用准备就绪时创建窗口
app.whenReady().then(() => {
  logToFile('🚀 Sora2 应用启动');
  logToFile(`📂 工作目录: ${process.cwd()}`);
  logToFile(`📦 是否打包: ${app.isPackaged}`);
  logToFile(`🗂️ 用户数据目录: ${app.getPath('userData')}`);
  logToFile(`📁 应用目录: ${app.getAppPath()}`);
  logToFile(`🔧 资源目录: ${process.resourcesPath || 'N/A'}`);
  
  // 隐藏默认菜单栏（文件、编辑、视图、帮助等）
  Menu.setApplicationMenu(null);
  logToFile('🚫 已隐藏默认菜单栏');
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      logToFile('🔄 重新激活应用，创建新窗口');
      createWindow();
    }
  });
});

// 所有窗口关闭时退出应用 (macOS除外)
app.on('window-all-closed', () => {
  logToFile('🚪 所有窗口已关闭');
  
  if (nodeServerProcess) {
    logToFile('🛑 关闭 Node.js 服务器进程');
    nodeServerProcess.kill();
  }
  
  if (server) {
    logToFile('🛑 关闭 HTTP 服务器');
    server.close();
  }
  
  if (process.platform !== 'darwin') {
    logToFile('🔚 退出应用');
    app.quit();
  }
});

// 应用退出前清理资源
app.on('before-quit', () => {
  logToFile('🔚 应用即将退出，清理资源');
  
  if (nodeServerProcess) {
    logToFile('🛑 退出前关闭 Node.js 服务器');
    nodeServerProcess.kill();
  }
  
  if (server) {
    logToFile('🛑 退出前关闭 HTTP 服务器');
    server.close();
  }
});

// 阻止新窗口创建
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
    shell.openExternal(navigationUrl);
  });
});

// 处理应用协议 (可选)
app.setAsDefaultProtocolClient('ai-videoflow');

// IPC处理程序
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-platform', () => {
  return process.platform;
});