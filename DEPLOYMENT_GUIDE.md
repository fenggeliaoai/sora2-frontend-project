# Sora2 AI 视频生成平台 - 独立应用部署指南

## 📋 项目概述

Sora2 前端项目是一个独立的 Next.js + Electron 应用，包含 AI 视频生成、多模型对话、用户管理和登录注册等功能。

## 🚀 技术架构

### 前端技术栈
- **Next.js 15.3.2** - React 全栈框架
- **React 19** - UI 库
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **Electron 38.3.0** - 桌面应用打包

### 打包方式
- **静态导出模式** (`output: 'export'`)
- **简单 HTTP 服务器** - 内置 Node.js 服务器
- **Electron Builder** - 跨平台打包工具

## 📁 项目结构

```
sora2-frontend-project/
├── app/                          # Next.js App Router 页面
│   ├── sora2/                   # Sora2 视频生成页面
│   ├── (auth)/                  # 登录注册页面
│   │   ├── login/
│   │   └── register/
│   ├── profile/                 # 用户管理页面
│   ├── multichat/               # 多模型对话页面
│   └── layout.tsx               # 根布局
├── public/                      # 静态资源
│   ├── electron.js              # Electron 主进程
│   ├── logo.ico                # 应用图标
│   └── config.json             # 配置文件
├── utils/                       # 工具函数
├── next.config.js               # Next.js 配置
├── package.json                 # 项目配置
└── out/                         # 构建输出目录
    ├── index.html               # 主页面
    ├── login/index.html         # 登录页面
    ├── profile/index.html       # 用户页面
    ├── sora2/index.html        # Sora2页面
    └── _next/                   # Next.js 静态资源
```

## ⚙️ 开发环境配置

### 1. 安装依赖
```bash
npm install
```

### 2. 开发模式运行
```bash
npm run dev
```
应用将在 `http://localhost:3000` 启动

### 3. 主要开发命令
```bash
npm run dev          # 开发服务器
npm run build        # 构建静态文件
npm run lint         # 代码检查
npm run electron-dev  # Electron 开发模式
```

## 📦 构建和打包

### 1. 静态文件构建
```bash
npm run build
```
生成静态文件到 `out/` 目录

### 2. Electron 应用打包
```bash
npm run dist
```
生成可执行文件到 `dist-electron/` 目录

### 3. 打包输出
- **Windows**: `dist-electron/Sora2 AI 视频生成 Setup 1.0.0.exe`
- **macOS**: `Sora2 AI 视频生成.dmg`
- **Linux**: `Sora2 AI 视频生成.AppImage`

## 🔧 配置管理

### API 配置文件位置
项目支持多层次的 API 配置：

#### 1. 配置文件 (`public/config.json`)
```json
{
  "apiUrl": "http://localhost:5000",
  "timeout": 30000
}
```

#### 2. 环境变量
```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
```

#### 3. 配置读取优先级
1. 用户自定义配置 (localStorage)
2. 项目配置文件
3. 环境变量
4. 默认配置

## 🌐 应用功能模块

### 1. Sora2 AI 视频生成 (`/sora2`)
- **核心功能**: AI 视频生成
- **特性**:
  - 图片参考生成
  - 多语言支持 (中文、英文、泰语等)
  - 多种分辨率选项
  - 智能提示词生成
  - 视频预览和下载
  - 任务队列管理 (最多5个并发)
  - 任务状态监控
  - 分页显示历史任务

### 2. 多模型对话 (`/multichat`)
- **功能**: AI 对话交互
- **支持平台**: OpenAI, Claude, Gemini, DeepSeek 等

### 3. 用户管理 (`/profile`)
- **功能**: 个人信息管理
- **特性**:
  - AI 平台密钥配置
  - 账户状态监控
  - 使用统计

### 4. 登录注册 (`/login`, `/register`)
- **认证方式**: JWT Token
- **特性**: 
  - 自动登录状态检测
  - 路由保护

## 🔍 静态服务器架构

### 路由处理逻辑
```javascript
// 请求处理优先级
1. 静态资源 (.js, .css, .png 等) → 直接返回
2. 已有 .html 扩展名 → 直接使用
3. 检查 {path}.html → 使用该文件
4. 检查 {path}/index.html → 使用该文件  
5. 其他情况 → 返回 index.html (客户端路由)
```

### 支持的路由
- `/` → `index.html` (主页面)
- `/login` → `login/index.html`
- `/profile` → `profile/index.html`
- `/sora2` → `sora2/index.html`
- `/multichat` → `multichat/index.html`

## 🛠️ 开发指南

### 1. 添加新页面
```bash
# 创建页面文件
mkdir app/new-page
echo "export default function NewPage() { return <div>New Page</div>; }" > app/new-page/page.tsx

# Next.js 会自动生成静态文件到 out/new-page/index.html
```

### 2. 修改配置
编辑 `public/config.json` 或使用环境变量设置 API 地址

### 3. 样式开发
项目使用 Tailwind CSS，支持组件库：
```typescript
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
```

## 🔍 日志和调试

### 应用日志位置
- **Windows**: `%APPDATA%\sora2-frontend-project\sora2-app.log`
- **macOS**: `~/Library/Logs/sora2-frontend-project/sora2-app.log`
- **Linux**: `~/.config/sora2-frontend-project/sora2-app.log`

### 调试功能
- **开发者工具**: 应用启动后按 F12 打开
- **诊断页面**: 启动失败时自动显示诊断信息
- **详细日志**: 包含路由、API 请求、错误信息

## 🚀 部署说明

### 1. 开发环境部署
```bash
# 启动开发服务器
npm run dev

# 启动 Electron 开发模式
npm run electron-dev
```

### 2. 生产环境部署
```bash
# 构建静态文件
npm run build

# 打包 Electron 应用
npm run dist

# 分发安装包
# Windows: 运行 .exe 安装程序
# macOS: 打开 .dmg 文件
# Linux: 运行 .AppImage 文件
```

### 3. 服务端依赖
应用需要连接到后端 API 服务：
- **Flask API**: `../api/` 目录中的 Python 服务
- **数据库**: MySQL 数据库
- **端口**: API 服务默认在 `http://localhost:5000`

## 📋 注意事项

### 1. 安全考虑
- 应用包含后端 API 配置文件
- 打包时需要确保 API 服务可访问
- 避免在配置文件中包含敏感信息

### 2. 文件大小
- 完整应用包大小约 200-300MB
- 包含 Node.js 运行时环境
- 包含所有前端资源和依赖

### 3. 兼容性
- **Windows**: Windows 10+
- **macOS**: macOS 10.13+
- **Linux**: 大多数现代发行版

## 🐛 故障排除

### 1. 常见问题

#### Q: 应用启动后显示"正在跳转..."但页面空白
**A**: 检查后端 API 服务是否正常运行，配置文件中的 `apiUrl` 是否正确。

#### Q: 打包后的 exe 文件无法启动
**A**: 查看日志文件中的详细错误信息，检查是否有权限问题或缺少依赖。

#### Q: 静态文件 404 错误
**A**: 检查 `out/` 目录是否包含对应的 HTML 文件，确认路由映射是否正确。

#### Q: API 请求失败
**A**: 检查网络连接，确认 API 服务是否在指定端口运行。

### 2. 调试步骤
1. 查看应用日志文件
2. 打开开发者工具检查网络请求
3. 验证 API 服务状态
4. 检查配置文件设置

## 📞 技术支持

如遇到部署问题，请提供以下信息：
- 操作系统版本
- 应用版本号
- 错误日志内容
- 配置文件设置
- 网络环境描述

---

**文档版本**: 1.0  
**最后更新**: 2025-12-02  
**维护者**: Sora2 AI 团队