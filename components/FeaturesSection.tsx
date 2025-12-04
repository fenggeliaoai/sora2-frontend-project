
export default function FeaturesSection() {
  const features = [
    {
      icon: 'ri-time-line',
      title: '节省 90% 时间',
      titleEn: 'Save 90% Time',
      description: '从创意到成片仅需几分钟，告别繁琐的视频制作流程',
      descriptionEn: 'From idea to video in minutes, say goodbye to tedious production workflows'
    },
    {
      icon: 'ri-award-line', 
      title: '专业级品质',
      titleEn: 'Professional Quality',
      description: '基于前沿AI技术，输出电影级画质和自然语音效果',
      descriptionEn: 'Built on cutting-edge AI technology for cinema-quality visuals and natural speech'
    },
    {
      icon: 'ri-mouse-line',
      title: '一键操作',
      titleEn: 'One-Click Operation', 
      description: '无需专业技能，简单几步即可生成高质量视频内容',
      descriptionEn: 'No professional skills required, create high-quality videos in simple steps'
    },
    {
      icon: 'ri-global-line',
      title: '多渠道发布',
      titleEn: 'Multi-Channel Publishing',
      description: '支持一键发布到YouTube、TikTok、微博等多个平台',
      descriptionEn: 'One-click publishing to YouTube, TikTok, Weibo and multiple platforms'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            为什么选择 AI VideoFlow Studio
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Why Choose AI VideoFlow Studio — 让视频创作变得简单高效
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-purple-200 h-full">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <i className={`${feature.icon} text-white text-2xl`}></i>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-purple-600 font-medium mb-3">
                  {feature.titleEn}
                </p>
                <p className="text-gray-600 leading-relaxed mb-2">
                  {feature.description}
                </p>
                <p className="text-sm text-gray-500 leading-relaxed">
                  {feature.descriptionEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
