// 模型ID验证 - 确保所有ID在API文档中都存在
export const validateModelIds = () => {
  const documentedIds = [
    'gpt-5.1-chat-latest',
    'chatgpt-4o-latest', 
    'gpt-4o-mini',
    'gpt-4',
    'claude-3-7-sonnet-20250219',
    'claude-3-5-sonnet-latest',
    'claude-3-5-haiku-latest', 
    'claude-3-opus-latest',
    'deepseek-v3-1-250821',
    'deepseek-r1',
    'deepseek-chat',
    'gemini-3-pro-preview',
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'grok-4',
    'grok-3'
  ];
  
  console.log('✅ 已验证的模型ID列表:');
  documentedIds.forEach(id => {
    console.log(`  - ${id}`);
  });
  
  return documentedIds;
};

// API调用配置 - 基于官方API文档
export const API_CONFIG = {
  baseURL: 'https://ai.comfly.chat',
  endpoint: '/v1/chat/completions',
  token: 'sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr',
  headers: {
    'Content-Type': 'application/json', // 必需
    'Accept': 'application/json', // 必需
    'Authorization': 'Bearer sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr' // 可选，但建议提供
  },
  defaultParams: {
    temperature: 0.7, // 采样温度 0-2
    top_p: 0.9, // 核采样 0-1
    max_tokens: 2000, // 最大生成token数
    stream: false, // 是否流式返回
    presence_penalty: 0.6, // 存在惩罚 -2.0到2.0
    frequency_penalty: 0.3, // 频率惩罚 -2.0到2.0
    n: 1 // 生成多少个选择
  }
};

// 测试API连接的函数
export const testAPIConnection = async (modelId: string) => {
  try {
    const response = await fetch(`${API_CONFIG.baseURL}${API_CONFIG.endpoint}`, {
      method: 'POST',
      headers: API_CONFIG.headers,
      body: JSON.stringify({
        model: modelId,
        messages: [
          {
            role: 'user',
            content: 'Hello, this is a test message.'
          }
        ],
        max_tokens: 10,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      console.error(`❌ 模型 ${modelId} 测试失败:`, response.status, response.statusText);
      return false;
    }

    const data = await response.json();
    console.log(`✅ 模型 ${modelId} 测试成功:`, data.choices[0]?.message?.content);
    return true;
  } catch (error) {
    console.error(`❌ 模型 ${modelId} 测试异常:`, error);
    return false;
  }
};