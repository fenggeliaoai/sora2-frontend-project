# 任务失败原因显示功能增强

## 功能概述
为Sora2任务列表添加了详细的失败原因显示功能，使用`error_message`字段来展示具体的错误信息。

## 修改内容

### 1. Task接口更新
**新增字段：**
```typescript
interface Task {
  // ... 其他字段
  error?: string;
  error_message?: string; // 新增：详细的错误信息字段
  // ... 其他字段
}
```

### 2. TaskList组件UI增强
**错误信息显示区域：**
```tsx
{/* 错误信息 */}
{task.status === 'failed' && (task.error_message || task.error) && (
  <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-lg">
    <div className="flex items-start space-x-1">
      <i className="ri-error-warning-line text-red-500 text-sm mt-0.5 flex-shrink-0"></i>
      <p className="text-xs text-red-700 break-words">
        {task.error_message || task.error}
      </p>
    </div>
  </div>
)}
```

### 3. 数据处理逻辑增强

#### 轮询状态更新：
```typescript
error_message: result.error_message || result.error?.message || (typeof result.error === 'string' ? result.error : null),
```

#### 历史任务数据转换：
```typescript
error: video.error_message || video.error, // 兼容旧字段
error_message: video.error_message, // 新的错误信息字段
```

## 显示特性

### 1. 优先级机制
- **优先显示** `error_message` 字段
- **回退显示** `error` 字段（兼容性）
- **智能提取** 从 `error.message` 提取内容

### 2. UI特性
- **红色背景** 醒目的错误提示区域
- **图标提示** 错误警告图标
- **文字换行** 支持长错误信息的自动换行
- **响应式** 在小屏幕设备上正常显示

### 3. 错误信息格式
支持多种错误信息格式：
```typescript
// 字符串格式
error_message: "视频生成失败：内容审核不通过"

// 对象格式
error: {
  message: "视频生成失败：内容审核不通过"
}

// 混合格式
error_message: "详细错误描述"
error: "简短错误描述"
```

## 使用效果

### 前端轮询任务：
当任务失败时，会自动从API响应中提取错误信息：
```javascript
console.log(`🎯 关键字段检查:`, {
  status: 'failed',
  hasError: true,
  errorMessage: '视频生成失败：内容不符合规范'
});
```

### 历史任务加载：
从数据库加载历史任务时会显示完整的错误信息：
```javascript
console.log(`📋 处理历史任务 abc12345:`, {
  status: 'failed',
  hasError: true,
  errorMessage: '视频生成失败：内容审核不通过...'
});
```

### 用户界面：
失败任务会显示：
- 🚨 错误图标
- "视频生成失败：内容审核不通过"
- 红色背景的错误提示框

## 数据流程

### 1. 任务创建和轮询：
1. 轮询检测到失败状态
2. 从API响应提取 `error_message` 或 `error`
3. 更新前端任务列表
4. 在UI中显示错误信息

### 2. 历史任务加载：
1. 从数据库获取任务记录
2. 转换 `error_message` 字段
3. 在任务列表中显示错误信息
4. 支持长文本的错误描述

## 兼容性

### 向后兼容：
- 支持旧的 `error` 字段
- 支持新的 `error_message` 字段
- 自动选择最详细的错误信息

### 数据库兼容：
- 数据库字段：`error_message`
- API返回：包含 `error_message` 或 `error`
- 前端处理：自动解析和显示

## 日志示例

```javascript
// 任务失败时的日志
🎯 任务 abc12345 原始API返回数据: {
  "status": "failed",
  "error_message": "视频生成失败：内容包含敏感词汇",
  "error": "内容审核失败"
}

📋 处理历史任务 abc12345: {
  status: 'failed',
  hasError: true,
  errorMessage: '视频生成失败：内容包含敏感词汇...'
}
```

这个增强功能确保用户能够清楚地了解每个任务失败的具体原因，提升了用户体验和问题诊断能力。