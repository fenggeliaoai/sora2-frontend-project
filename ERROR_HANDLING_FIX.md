# 任务错误处理修复说明

## 问题描述
当任务失败时，页面出现JavaScript错误，导致功能异常。原因是API返回的错误信息结构为 `error.message` 格式，但代码中的错误处理逻辑存在兼容性问题。

## API错误信息结构
```json
{
    "id": "video_38f0392e-6568-471f-a1c7-ae86cb37a9af",
    "status": "failed",
    "error": {
        "code": "",
        "message": "当前不支持上传包含写实人物的图像。"
    },
    // ... 其他字段
}
```

## 修复内容

### 1. 增强错误信息提取逻辑
**修复前：**
```typescript
const errorMessage = typeof result.error === 'string' ? result.error : result.error?.message || '未知错误';
```

**修复后：**
```typescript
let errorMessage = '未知错误';
try {
  if (typeof result.error === 'string') {
    errorMessage = result.error;
  } else if (result.error && typeof result.error === 'object' && result.error.message) {
    errorMessage = result.error.message;
  } else if (result.error_message) {
    errorMessage = result.error_message;
  } else {
    errorMessage = '视频生成失败，请稍后重试';
  }
} catch (parseError) {
  console.warn('解析错误信息失败:', parseError);
  errorMessage = '错误信息解析失败';
}
```

### 2. 安全的error_message提取
**使用IIFE包装安全提取：**
```typescript
error_message: (() => {
  try {
    if (result.error_message) return result.error_message;
    if (typeof result.error === 'string') return result.error;
    if (result.error && typeof result.error === 'object' && result.error.message) return result.error.message;
    return null;
  } catch (e) {
    console.warn('解析error_message失败:', e);
    return null;
  }
})(),
```

### 3. 增强错误信息日志记录
**详细的错误字段分析：**
```typescript
console.log(`🎯 关键字段检查:`, {
  status: result.status,
  failed: result.status === 'failed',
  hasError: !!result.error,
  errorType: typeof result.error,
  errorMessage: (() => {
    if (typeof result.error === 'string') return result.error;
    if (result.error && typeof result.error === 'object' && result.error.message) return result.error.message;
    return null;
  })(),
  hasErrorMessage: !!result.error_message
});
```

### 4. 数据库更新增强
**保留完整的错误信息：**
```typescript
const updateResult = await updateVideoTaskStatus(task.id, 'failed', {
  error_message: errorMessage,
  error: result.error // 保留原始错误对象
});
```

## 支持的错误格式

### 1. 字符串格式
```json
{
  "error": "当前不支持上传包含写实人物的图像。"
}
```

### 2. 对象格式（API返回的格式）
```json
{
  "error": {
    "code": "",
    "message": "当前不支持上传包含写实人物的图像。"
  }
}
```

### 3. 混合格式
```json
{
  "error": {
    "message": "详细错误描述"
  },
  "error_message": "简短错误描述"
}
```

## 错误处理优先级

1. **第一优先级** `result.error_message`
2. **第二优先级** `result.error` (字符串)
3. **第三优先级** `result.error.message` (对象)
4. **回退** 默认友好错误信息

## 安全特性

### 1. 异常捕获
- 所有错误信息解析都包装在 `try-catch` 中
- 防止解析错误导致的页面崩溃
- 提供默认的错误信息作为回退

### 2. 类型检查
- 严格检查 `typeof` 类型
- 验证对象结构的存在性
- 避免访问undefined属性

### 3. 日志记录
- 记录解析失败的情况
- 提供详细的错误结构分析
- 便于问题诊断和调试

## 预期效果

### 修复前：
- ❌ 页面JavaScript错误
- ❌ 功能异常
- ❌ 错误信息显示异常

### 修复后：
- ✅ 安全的错误处理
- ✅ 正确的错误信息显示
- ✅ 完整的错误日志记录
- ✅ 数据库错误信息保存

## 日志示例

```javascript
// 失败任务的完整日志
🔄 轮询任务状态 video_38 - 当前状态: processing, 进度: 0%
📡 任务 video_38 状态查询响应: 200
🎯 任务 video_38 原始API返回数据: {
  "status": "failed",
  "error": {
    "code": "",
    "message": "当前不支持上传包含写实人物的图像。"
  }
}
🎯 任务 video_38 关键字段检查: {
  status: 'failed',
  failed: true,
  hasError: true,
  errorType: 'object',
  errorMessage: '当前不支持上传包含写实人物的图像。',
  hasErrorMessage: false
}
❌ 任务 video_38 失败: 当前不支持上传包含写实人物的图像。
🔄 开始更新数据库失败状态...
✅ 任务 video_38 失败状态已更新到数据库
```

这个修复确保了无论API返回什么格式的错误信息，都能安全地解析和显示，避免页面崩溃并提供友好的用户体验。