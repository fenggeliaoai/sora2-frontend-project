
export default function UseCasesSection() {
  const useCases = [
    {
      title: '营销短视频',
      titleEn: 'Marketing Videos',
      description: '产品介绍、品牌宣传、活动推广',
      descriptionEn: 'Product demos, brand promotion, event marketing',
      image: 'https://readdy.ai/api/search-image?query=Professional%20marketing%20video%20production%20setup%20with%20product%20showcase%20displays%2C%20brand%20elements%20floating%20in%203D%20space%2C%20modern%20studio%20lighting%20with%20purple%20blue%20gradients%2C%20sleek%20commercial%20environment&width=400&height=300&seq=marketing&orientation=landscape',
      icon: 'ri-megaphone-line'
    },
    {
      title: '新闻资讯',
      titleEn: 'News Content',
      description: '时事报道、行业资讯、热点解读',
      descriptionEn: 'Current events, industry news, trending topics',
      image: 'https://readdy.ai/api/search-image?query=Modern%20news%20broadcasting%20studio%20with%20holographic%20news%20displays%2C%20digital%20information%20streams%2C%20professional%20lighting%20setup%20with%20blue%20purple%20ambient%20colors%2C%20futuristic%20journalism%20environment&width=400&height=300&seq=news&orientation=landscape',
      icon: 'ri-newspaper-line'
    },
    {
      title: '企业培训',
      titleEn: 'Corporate Training',
      description: '员工培训、技能提升、知识分享',
      descriptionEn: 'Employee training, skill development, knowledge sharing',
      image: 'https://readdy.ai/api/search-image?query=Corporate%20training%20environment%20with%20interactive%20learning%20displays%2C%20professional%20presentation%20setup%2C%20holographic%20educational%20content%2C%20modern%20office%20space%20with%20soft%20purple%20blue%20lighting&width=400&height=300&seq=corporate&orientation=landscape',
      icon: 'ri-presentation-line'
    },
    {
      title: '在线教育',
      titleEn: 'Online Education',
      description: '课程录制、知识讲解、学习辅导',
      descriptionEn: 'Course recording, knowledge explanation, learning assistance',
      image: 'https://readdy.ai/api/search-image?query=Online%20education%20studio%20with%20interactive%20learning%20interfaces%2C%20floating%20educational%20elements%2C%20digital%20classroom%20setup%20with%20warm%20purple%20blue%20lighting%2C%20modern%20e-learning%20environment&width=400&height=300&seq=education&orientation=landscape',
      icon: 'ri-graduation-cap-line'
    },
    {
      title: '社交媒体',
      titleEn: 'Social Media',
      description: '抖音、快手、小红书内容创作',
      descriptionEn: 'TikTok, Instagram, social platform content creation',
      image: 'https://readdy.ai/api/search-image?query=Social%20media%20content%20creation%20studio%20with%20multiple%20platform%20interfaces%2C%20trending%20content%20displays%2C%20creative%20workspace%20with%20vibrant%20purple%20blue%20neon%20lighting%2C%20influencer%20production%20environment&width=400&height=300&seq=social&orientation=landscape',
      icon: 'ri-heart-line'
    },
    {
      title: '电商直播',
      titleEn: 'E-commerce Live',
      description: '产品直播、销售推广、客户服务',
      descriptionEn: 'Product livestreaming, sales promotion, customer service',
      image: 'https://readdy.ai/api/search-image?query=E-commerce%20livestreaming%20studio%20with%20product%20displays%2C%20shopping%20interface%20elements%2C%20professional%20streaming%20setup%20with%20dynamic%20purple%20blue%20lighting%2C%20retail%20broadcast%20environment&width=400&height=300&seq=ecommerce&orientation=landscape',
      icon: 'ri-shopping-cart-line'
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            适用场景
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Use Cases — 覆盖各行业视频内容需求
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {useCases.map((useCase, index) => (
            <div key={index} className="group cursor-pointer">
              <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-purple-200">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={useCase.image}
                    alt={useCase.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute top-4 right-4 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <i className={`${useCase.icon} text-white text-xl`}></i>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    {useCase.title}
                  </h3>
                  <p className="text-sm text-purple-600 font-medium mb-3">
                    {useCase.titleEn}
                  </p>
                  <p className="text-gray-600 leading-relaxed mb-2">
                    {useCase.description}
                  </p>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    {useCase.descriptionEn}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:shadow-xl hover:scale-105 transition-all whitespace-nowrap">
            查看更多案例
          </button>
        </div>
      </div>
    </section>
  );
}
