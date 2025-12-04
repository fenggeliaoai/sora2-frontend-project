
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <i className="ri-video-line text-white text-lg"></i>
              </div>
              <span className="font-['Pacifico'] text-xl">Agent智能企业</span>
            </div>
            <p className="text-gray-400 mb-6 max-w-md">
              从文字到成片，AI 一键自动化。Write once, publish everywhere — 自动化生成高质量视频内容。
            </p>
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                <i className="ri-customer-service-2-line text-lg"></i>
              </div>
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                <i className="ri-mail-line text-lg"></i>
              </div>
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                <i className="ri-phone-line text-lg"></i>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">AI 工具</h3>
            <div className="space-y-2">
              <Link href="/workflow" className="block text-gray-400 hover:text-white transition-colors">
                完整工作流
              </Link>
              <Link href="/tools/copywriting" className="block text-gray-400 hover:text-white transition-colors">
                智能文案生成
              </Link>
              <Link href="/tools/tts" className="block text-gray-400 hover:text-white transition-colors">
                语音合成 (TTS)
              </Link>
              <Link href="/tools/digital-human" className="block text-gray-400 hover:text-white transition-colors">
                数字人生成
              </Link>
              <Link href="/tools/editing" className="block text-gray-400 hover:text-white transition-colors">
                智能剪辑
              </Link>
              <Link href="/tools/publishing" className="block text-gray-400 hover:text-white transition-colors">
                多平台发布
              </Link>
              <Link href="/tools/dify-chat" className="block text-gray-400 hover:text-white transition-colors">
                Dify 聊天助手
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">平台功能</h3>
            <div className="space-y-2">
              <Link href="/pricing" className="block text-gray-400 hover:text-white transition-colors">
                价格方案
              </Link>
              <Link href="/workflow" className="block text-gray-400 hover:text-white transition-colors">
                工作流管理
              </Link>
              <Link href="/login" className="block text-gray-400 hover:text-white transition-colors">
                立即登录
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-gray-400 text-sm">
            © 2025 AI VideoFlow Studio.
          </p>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <span className="text-gray-400 text-sm">
              智能视频创作平台
            </span>
            <span className="text-gray-400 text-sm">
              Powered by 河南聚梦科技有限公司
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
