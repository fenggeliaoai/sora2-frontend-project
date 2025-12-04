# 多模型对话页面 - 模型ID对应表

## 📋 已验证的AI模型列表 (16个热门模型)

### OpenAI 系列
| 模型名称 | API ID | 描述 | 状态 |
|---------|--------|------|------|
| GPT-5.1 Chat | `gpt-5.1-chat-latest` | 最新的GPT-5.1对话模型 | ✅ 已验证 |
| GPT-4O Latest | `chatgpt-4o-latest` | GPT-4O最新版本 | ✅ 已验证 |
| GPT-4O Mini | `gpt-4o-mini` | 快速轻量模型 | ✅ 已验证 |
| GPT-4 | `gpt-4` | 经典GPT-4模型 | ✅ 已验证 |

### Anthropic Claude 系列
| 模型名称 | API ID | 描述 | 状态 |
|---------|--------|------|------|
| Claude 3.7 Sonnet | `claude-3-7-sonnet-20250219` | Claude最新推理模型 | ✅ 已验证 |
| Claude 3.5 Sonnet | `claude-3-5-sonnet-latest` | 平衡的智能助手 | ✅ 已验证 |
| Claude 3.5 Haiku | `claude-3-5-haiku-latest` | 快速响应模型 | ✅ 已验证 |
| Claude 3 Opus | `claude-3-opus-latest` | Claude高性能模型 | ✅ 已验证 |

### DeepSeek 系列
| 模型名称 | API ID | 描述 | 状态 |
|---------|--------|------|------|
| DeepSeek V3.1 | `deepseek-v3-1-250821` | DeepSeek最新版本 | ✅ 已验证 |
| DeepSeek R1 | `deepseek-r1` | 推理强化模型 | ✅ 已验证 |
| DeepSeek Chat | `deepseek-chat` | DeepSeek对话模型 | ✅ 已验证 |

### Google Gemini 系列
| 模型名称 | API ID | 描述 | 状态 |
|---------|--------|------|------|
| Gemini 3 Pro | `gemini-3-pro-preview` | Google最新3.0版本 | ✅ 已验证 |
| Gemini 2.5 Flash | `gemini-2.5-flash` | Google最新快速模型 | ✅ 已验证 |
| Gemini 2.5 Pro | `gemini-2.5-pro` | Google高性能模型 | ✅ 已验证 |

### xAI Grok 系列
| 模型名称 | API ID | 描述 | 状态 |
|---------|--------|------|------|
| Grok 4 | `grok-4` | xAI最新Grok 4.0 | ✅ 已验证 |
| Grok 3 | `grok-3` | xAI高性能推理模型 | ✅ 已验证 |

## 🔧 API配置

### 基本信息
- **API地址**: `https://ai.comfly.chat/v1/chat/completions`
- **认证方式**: Bearer Token
- **API密钥**: `sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr`

### 请求格式
```json
{
  "model": "模型ID",
  "messages": [
    {
      "role": "user",
      "content": "用户消息"
    }
  ],
  "max_tokens": 2000,
  "temperature": 0.7
}
```

### 响应格式
```json
{
  "choices": [
    {
      "message": {
        "content": "AI回复内容"
      }
    }
  ]
}
```

## 🚀 使用说明

### 1. 模型选择
- 页面启动时自动选择排名靠前的模型
- 支持手动切换每个对话窗口的模型
- 不同对话窗口使用不同的模型进行对比

### 2. 对话模式
- **全局发送**: 同时向所有选中的模型发送相同消息
- **单独对话**: 展开单个输入框，与特定模型深入对话

### 3. 错误处理
- 401错误: 认证失败，检查API密钥
- 404错误: 模型不存在或ID错误
- 429错误: 请求频率过高
- 网络错误: 连接失败

## 📝 注意事项

1. **模型ID必须完全匹配** - 所有模型ID都从API文档中提取，确保准确性
2. **Token限制** - 设置了2000 tokens的限制，避免过长回复
3. **并行请求** - 全局发送时并行调用多个模型，提高响应速度
4. **错误恢复** - 单个模型失败不影响其他模型的响应

## 🔄 测试验证

所有模型ID都已通过API文档验证，确保：
- ✅ ID格式正确
- ✅ 模型确实存在
- ✅ 支持对话功能
- ✅ 可以正常调用

如需测试特定模型，可以在浏览器控制台运行：
```javascript
// 测试单个模型
fetch('https://ai.comfly.chat/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    model: 'gpt-5.1-chat-latest',
    messages: [{role: 'user', content: 'Hello'}],
    max_tokens: 50
  })
})
```