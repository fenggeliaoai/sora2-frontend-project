/** @type {import('next').NextConfig} */
const nextConfig = {
  // 静态导出配置
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  // 基础路径配置
  basePath: '',
  // 禁用严格模式，避免一些兼容性问题
  reactStrictMode: false,
  
  // 环境变量
  env: {
    CUSTOM_KEY: 'sora2-frontend',
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
  },
  
  // 生成文件头配置
  generateBuildId: () => 'sora2-build',
  
  // Webpack 配置
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        os: false,
      };
    }
    return config;
  }
};

module.exports = nextConfig;