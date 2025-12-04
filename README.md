# Sora2 前端项目

## 项目描述
这是从原AI VideoFlow Studio项目中提取的前端项目，包含以下核心功能：
- Sora2 AI视频生成
- 多模型对话
- 用户登录/注册
- 个人资料管理

## 功能特性
- 🎬 **Sora2 AI视频生成**：支持文本生成视频，图片识别生成提示词
- 💬 **多模型对话**：集成多个AI模型进行对话
- 🔐 **用户认证**：完整的登录注册系统
- ⚙️ **个人资料**：用户配置管理
- 🎨 **现代化UI**：使用Tailwind CSS构建的响应式界面

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
npm start
```

### 启动生产服务器
```bash
npm start
```

## 访问地址
- 开发环境：http://localhost:3000
- 生产环境：根据配置而定

## 项目结构
```
├── app/
│   ├── (auth)/           # 登录/注册路由组
│   │   ├── login/
│   │   └── register/
│   ├── sora2/           # Sora2视频生成
│   ├── chat/            # 多模型对话
│   ├── profile/         # 个人资料
│   ├── layout.tsx       # 根布局
│   └── page.tsx         # 首页
├── components/          # 共用组件
├── utils/              # 工具函数
├── providers/          # Context提供者
├── types/              # TypeScript类型
├── public/             # 静态资源
└── README.md
```

## 环境变量
创建`.env.local`文件：
```bash
NEXT_PUBLIC_MAIN_API=http://localhost:5000
NEXT_PUBLIC_AI_AGGREGATION_URL=https://ai.comfly.chat
```

## 依赖说明
- Next.js 15 - React框架
- TypeScript - 类型安全
- Tailwind CSS - 样式框架
- Lucide React - 图标库
- 其他必要的依赖包

## 开发注意事项
1. 确保后端API服务正在运行
2. 检查环境变量配置是否正确
3. 使用`npm run lint`检查代码规范

## 许可证
ISC License