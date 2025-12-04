# 任务列表错误信息布局优化

## 修改目标
将失败任务的错误信息从任务描述下方移动到"失败"标签旁边，使界面更紧凑、直观。

## 布局变更

### 修改前的布局
```
┌─────────────────────────────────────────────────────────┐
│ 📝 生成写实人物视频                                     │
│ sora-2 • 720x1280 • 10秒                                 │
│ 2025-12-02 14:30:00                                     │
│                                          ❌ 失败       │
├─────────────────────────────────────────────────────────┤
│ 🚨 当前不支持上传包含写实人物的图像。                      │  ← 占用大量空间
│ [重试]                                                │
└─────────────────────────────────────────────────────────┘
```

### 修改后的布局
```
┌─────────────────────────────────────────────────────────┐
│ 📝 生成写实人物视频                                     │
│ sora-2 • 720x1280 • 10秒                                 │
│ 2025-12-02 14:30:00                                     │
│                          🚨 当前不支持...  ❌ 失败   │  ← 紧凑显示
│                                                         │
│ [重试]                                                │
└─────────────────────────────────────────────────────────┘
```

## 技术实现

### 1. 右侧容器重构
```tsx
<div className="flex flex-col items-end space-y-1">
  {/* 失败状态时显示错误信息 */}
  {task.status === 'failed' && (task.error_message || task.error) && (
    <div className="max-w-[180px] group relative">
      <div className="flex items-center space-x-1">
        <i className="ri-error-warning-line text-red-500 text-xs flex-shrink-0"></i>
        <p className="text-xs text-red-600 truncate" title={完整错误信息}>
          {截断的错误信息}
        </p>
      </div>
      
      {/* 悬停时显示完整错误信息 */}
      <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-10">
        <div className="bg-gray-800 text-white text-xs rounded p-2 max-w-[300px] shadow-lg">
          {完整错误信息}
        </div>
      </div>
    </div>
  )}
  
  {/* 状态标签 */}
  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
    {getStatusText(task.status)}
  </div>
</div>
```

### 2. 移除原有错误区域
```tsx
// 删除了这部分代码：
{task.status === 'failed' && (task.error_message || task.error) && (
  <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-lg">
    {/* 原来的错误信息显示 */}
  </div>
)}
```

## 设计特性

### 1. 视觉优化
- **图标提示** - 小的红色警告图标 `ri-error-warning-line`
- **颜色协调** - 红色文字与错误状态保持一致
- **紧凑布局** - 错误信息与状态标签垂直对齐

### 2. 文本处理
- **智能截断** - 超长错误信息自动截断并显示省略号
- **悬停提示** - 鼠标悬停显示完整的错误信息
- **最大宽度** - 错误信息最大宽度180px，避免影响整体布局

### 3. 交互增强
- **tooltip功能** - `group hover` 悬停时显示完整错误信息
- **z-index层级** - 确保tooltip在其他元素之上
- **阴影效果** - tooltip带有阴影，视觉效果更好

## 响应式适配

### 小屏幕设备
- 错误信息最大宽度限制在180px
- 文字截断确保不破坏布局
- tooltip在右对齐，避免超出屏幕

### 悬停体验
```css
.group:hover .group-hover\:block {
  display: block;
}
```

## 效果对比

### 空间节省
- **修改前**: 错误信息占用完整一行，约30-40px高度
- **修改后**: 错误信息与状态标签共享空间，节省20-30px高度

### 信息密度
- **修改前**: 错误信息分散显示，视觉重点不突出
- **修改后**: 错误信息与状态紧密关联，一目了然

### 可读性
- **修改前**: 需要滚动查看完整错误信息
- **修改后**: 悬停即可查看完整信息，操作更便捷

## 适用场景

### 短错误信息
```
🚨 参数错误  ❌ 失败
```

### 长错误信息
```
🚨 当前不支持上传包含写实人物的图像...  ❌ 失败
```

### 悬停查看完整信息
```
悬停显示: "当前不支持上传包含写实人物的图像。"
```

这个优化使任务列表更加紧凑、直观，同时保持了完整的信息可访问性，提升了整体用户体验。