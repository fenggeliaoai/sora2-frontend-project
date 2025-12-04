# 本地API配置说明

## 概述
为了方便exe打包后的配置管理，项目现在支持多种配置方式的优先级加载。

## 配置优先级（从高到低）

### 1. 用户自定义配置（运行时设置）
- 存储位置：localStorage
- 设置方式：通过配置界面或调用 `setLocalApiConfig()`
- 特点：最高优先级，适合用户个性化设置

### 2. 配置文件（推荐用于exe打包）
- 文件位置：`public/config.json`
- 修改方式：直接编辑文件内容
- 特点：适合打包后统一配置管理

示例配置文件：
```json
{
  "localApi": {
    "baseUrl": "http://127.0.0.1:5000",
    "timeout": 30000
  },
  "app": {
    "name": "Sora2 AI 视频生成",
    "version": "1.0.0"
  }
}
```

### 3. 环境配置（开发环境）
- 定义位置：`utils/localConfig.ts`
- 包含：开发环境和生产环境的默认配置
- 特点：自动根据环境切换

### 4. 默认配置
- 定义位置：`utils/localConfig.ts`
- 内容：最后的fallback配置

## exe打包使用指南

### 方法一：修改config.json文件（推荐）
1. 打包完成后，在程序目录下找到 `config.json` 文件
2. 用文本编辑器打开，修改 `localApi.baseUrl` 为实际的API地址
3. 保存文件，重启程序

### 方法二：通过配置界面（如果有提供）
1. 在程序的设置或配置页面中找到API配置选项
2. 输入正确的API地址和超时时间
3. 点击保存

### 方法三：预打包配置
1. 在打包前修改 `public/config.json` 文件
2. 重新打包exe
3. 这样所有用户都会使用这个预设配置

## 配置文件结构说明

```typescript
interface LocalApiConfig {
  baseUrl: string;    // API基础地址
  timeout: number;    // 超时时间（毫秒）
}

interface AppConfig {
  name: string;       // 应用名称
  version: string;    // 应用版本
}

interface ConfigFile {
  localApi: LocalApiConfig;
  app: AppConfig;
}
```

## 常见配置场景

### 开发环境
```json
{
  "localApi": {
    "baseUrl": "http://127.0.0.1:5000",
    "timeout": 30000
  }
}
```

### 生产环境（本地部署）
```json
{
  "localApi": {
    "baseUrl": "http://localhost:5000",
    "timeout": 30000
  }
}
```

### 生产环境（远程服务器）
```json
{
  "localApi": {
    "baseUrl": "https://api.yourdomain.com",
    "timeout": 45000
  }
}
```

## 注意事项

1. **地址格式**：确保使用完整的URL格式，包含 `http://` 或 `https://`
2. **端口设置**：根据实际API服务端口配置
3. **超时时间**：网络环境较差时可适当增加超时时间
4. **权限问题**：确保exe程序有读写配置文件的权限
5. **备份配置**：修改配置前建议备份原文件

## 故障排除

### 连接失败检查
1. 确认API服务是否正常运行
2. 检查防火墙设置
3. 验证地址和端口是否正确
4. 测试网络连通性

### 配置不生效
1. 检查JSON格式是否正确
2. 确认文件路径和权限
3. 清除浏览器缓存或localStorage
4. 重启应用程序