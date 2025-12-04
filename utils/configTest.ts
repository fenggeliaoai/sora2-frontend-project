/**
 * 本地配置测试脚本
 * 用于验证配置文件是否正确加载
 */

import { getEffectiveApiConfigSync, loadConfigFromJson } from '../utils/localConfig';

// 测试配置加载
console.log('🔧 开始测试本地API配置...');

// 测试同步配置获取
const syncConfig = getEffectiveApiConfigSync();
console.log('✅ 同步配置获取成功:', syncConfig);

// 测试异步配置加载（仅在浏览器环境中）
if (typeof window !== 'undefined') {
  loadConfigFromJson().then(jsonConfig => {
    console.log('✅ JSON配置加载结果:', jsonConfig);
  }).catch(error => {
    console.error('❌ JSON配置加载失败:', error);
  });
}

// 测试配置文件内容
console.log('📄 配置文件路径:', '/config.json');
console.log('📄 当前配置优先级: 用户自定义 > config.json > 环境配置 > 默认配置');

export const testConfig = () => {
  console.log('🧪 配置测试完成');
};