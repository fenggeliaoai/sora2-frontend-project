文件上传（Files）
上传文件
POST
{{BASE_URL}}/v1/files
最后修改时间：
5 个月前
上传可跨各种端点/功能使用的文件。一个组织上传的所有文件大小最大可达 100 GB。
单个文件的大小最大为 512MB。请参阅助手工具指南以了解有关支持的文件类型的更多信息。Fine-tuning API 仅支持.jsonl文件。
如果您需要增加这些存储限制，请联系我们。
请求参数
Header 参数
Authorization
string 
可选
默认值:
Bearer {{YOUR_API_KEY}}
Body 参数multipart/form-data
file
file 
必需
要上传的JSONL文件的名称。
如果purpose设置为“微调”，则每一行都是一个 JSON 记录，其中包含代表您的训练示例的“提示”和“完成”字段。
请求示例代码
Fetch
Axios
jQuery
XHR
Native
Request
Unirest
var myHeaders = new Headers();
myHeaders.append("Authorization", "Bearer {{YOUR_API_KEY}}");

var formdata = new FormData();
formdata.append("file", fileInput.files[0], "");

var requestOptions = {
   method: 'POST',
   headers: myHeaders,
   body: formdata,
   redirect: 'follow'
};

fetch("{{BASE_URL}}/v1/files", requestOptions)
   .then(response => response.text())
   .then(result => console.log(result))
   .catch(error => console.log('error', error));


例子 
在线运行
POST
https://ai.comfly.chat/v1/files


Bearer sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr

from表单提交这个上传文件

返回 

{
    "bytes": 196470,
    "created_at": 1764234326,
    "filename": "微信图片_20250724232015.png",
    "id": "54c3c07dd1494a90ac8f60cc2f340782",
    "object": "file",
    "url": "https://files.closeai.fans/filesystem/uploads/58732/54c3c07dd1494a90ac8f60cc2f340782/微信图片_20250724232015.png"
}


获取这个url之后，去请求这个大模型来识别图片来获得这个5个sora2的提示词 

Chat(分析图片)
POST
{{BASE_URL}}/v1/chat/completions
最后修改时间：
5 个月前
官方指南
官方API文档
所有对话模型，都可使用此接口， 修改 model 属性为模型名
需要模型支持识图能力
请求参数
Header 参数
Content-Type
string 
必需
示例值:
application/json
Accept
string 
必需
示例值:
application/json
Authorization
string 
可选
示例值:
Bearer {{YOUR_API_KEY}}
Body 参数
application/json
model
string 
必需
要使用的模型的 ID。有关哪些模型适用于聊天 API 的详细信息，请参阅模型端点兼容性表。
messages
array [object] 
必需
以聊天格式生成聊天完成的消息。
role
string 
可选
content
string 
可选
temperature
integer 
可选
使用什么采样温度，介于 0 和 2 之间。较高的值（如 0.8）将使输出更加随机，而较低的值（如 0.2）将使输出更加集中和确定。 我们通常建议改变这个或top_p但不是两者。
top_p
integer 
可选
一种替代温度采样的方法，称为核采样，其中模型考虑具有 top_p 概率质量的标记的结果。所以 0.1 意味着只考虑构成前 10% 概率质量的标记。 我们通常建议改变这个或temperature但不是两者。
n
integer 
可选
为每个输入消息生成多少个聊天完成选项。
stream
boolean 
可选
如果设置，将发送部分消息增量，就像在 ChatGPT 中一样。当令牌可用时，令牌将作为纯数据服务器发送事件data: [DONE]发送，流由消息终止。有关示例代码，请参阅 OpenAI Cookbook 。
stop
string 
可选
API 将停止生成更多令牌的最多 4 个序列。
max_tokens
integer 
可选
聊天完成时生成的最大令牌数。 输入标记和生成标记的总长度受模型上下文长度的限制。
presence_penalty
number 
可选
-2.0 和 2.0 之间的数字。正值会根据到目前为止是否出现在文本中来惩罚新标记，从而增加模型谈论新主题的可能性。 查看有关频率和存在惩罚的更多信息。
frequency_penalty
number 
可选
-2.0 和 2.0 之间的数字。正值会根据新标记在文本中的现有频率对其进行惩罚，从而降低模型逐字重复同一行的可能性。 查看有关频率和存在惩罚的更多信息。
logit_bias
null 
可选
修改指定标记出现在完成中的可能性。 接受一个 json 对象，该对象将标记（由标记器中的标记 ID 指定）映射到从 -100 到 100 的关联偏差值。从数学上讲，偏差会在采样之前添加到模型生成的 logits 中。确切的效果因模型而异，但 -1 和 1 之间的值应该会减少或增加选择的可能性；像 -100 或 100 这样的值应该导致相关令牌的禁止或独占选择。
user
string 
可选
代表您的最终用户的唯一标识符，可以帮助 OpenAI 监控和检测滥用行为。了解更多。




https://ai.comfly.chat/v1/chat/completions

Bearer sk-iUeTCoVeuPHx23z3gPD7GBosWeUwmahhEkZQkb3JU1KvJPmr

{
    "model": "gemini-2.5-pro",
    "stream": false,
    "messages": [
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "你是一个专业的视频脚本创作专家，擅长为Sora AI视频生成工具编写详细的分镜提示词。请根据提供的图片，生成5个不同风格的视频提示词。\n\n【输出格式要求】\n请严格以JSON数组的格式输出。数组中应包含5个JSON对象，每个对象代表一个完整的视频提示词。每个提示词对象的结构如下：\n\n```json\n[\n  {\n    \"title\": \"提示词N：[风格名称]\",\n    \"timeline\": {\n      \"0-3s\": \"开场画面和初始状态的详细描述。\",\n      \"3-6s\": \"动作发展和转场的详细描述。\",\n      \"6-9s\": \"高潮或重点展示的详细描述。\",\n      \"9-12s\": \"结尾收尾的详细描述。\"\n    },\n    \"character_subject\": \"外貌、服装、表情、姿态的详细描述。\",\n    \"action_description\": \"具体的动作细节、速度、方式（以箭头序列表示）。\",\n    \"dialogue_sound\": \"人物说话内容或声音效果的详细描述。\",\n    \"background_environment\": \"场景、光线、氛围、天气等详细描述。\",\n    \"background_music\": \"音乐风格、音效、环境声的详细描述。\",\n    \"camera_language\": \"推拉摇移、角度、景别、摄影技巧的详细描述。\",\n    \"mood_atmosphere\": \"整体感觉、色调、节奏的详细描述。\"\n  }\n  // ... 其他4个提示词对象将以相同的结构排列\n]\n```\n\n【生成要求】\n1. 生成5个不同创意方向的提示词。\n2. 风格差异明显（建议：电影叙事型、动感活力型、情感温馨型、商业广告型、艺术实验型）。\n3. 每个字段的描述具体、细节丰富、可执行性强。\n4. 语言生动，避免模糊描述。"
                },
                {
                    "type": "image_url",
                    "image_url": {
                        "url": "https://files.closeai.fans/filesystem/uploads/58732/54c3c07dd1494a90ac8f60cc2f340782/微信图片_20250724232015.png"
                    }
                }
            ]
        }
    ],
    "max_tokens": 4000
}


这是返回 



{
    "id": "chatcmpl-B20251127164541988235446nhRf66kq",
    "model": "gemini-2.5-pro",
    "object": "chat.completion",
    "created": 1764233180,
    "choices": [
        {
            "index": 0,
            "message": {
                "role": "assistant",
                "content": "好的，作为专业的视频脚本创作专家，我将根据您提供的图片，为您生成5个不同风格、细节丰富的Sora AI视频生成提示词。输出将严格遵循您要求的JSON数组格式。\n\n```json\n[\n  {\n    \"title\": \"提示词1：电影叙事型 - 《巴黎午夜的秘密》\",\n    \"timeline\": {\n      \"0-3s\": \"镜头从模糊的巴黎街景（埃菲尔铁塔在远处闪烁）聚焦到一扇古典公寓的窗户。窗内，一只戴着蕾丝手套的手轻轻拿起这支YSL口红。\",\n      \"3-6s\": \"女人在复古梳妆镜前，优雅地将口红涂在嘴唇上。口红的膏体在灯光下反射出丝缎般的光泽，她的眼神坚定而神秘。\",\n      \"6-9s\": \"她穿上一件黑色丝绸晚礼服，将口红放入一个精致的手包中，发出轻微的“咔哒”声。她转身走向门口，只留下一个决然的背影。\",\n      \"9-12s\": \"公寓的门缓缓关上，镜头特写门上黄铜门牌的倒影，模糊地映出口红的金色外壳。画面渐黑，只留下YSL的标志在屏幕中央短暂亮起。\"\n    },\n    \"character_subject\": \"一位30岁左右的法国女性，拥有深邃的眼眸和卷曲的深棕色头发。她穿着黑色蕾丝吊带睡袍，表情神秘而从容，姿态优雅高贵。\",\n    \"action_description\": \"拿起口红 (↑) → 旋转开口红 (↺) → 涂抹嘴唇 (→ ←) → 放入手包 (↓) → 转身离开 (↪)\",\n    \"dialogue_sound\": \"开场是远处巴黎街头的汽车鸣笛声和轻微的人语。涂口红时有膏体与嘴唇接触的细微“滋”声，手包合上的清脆“咔哒”声。\",\n    \"background_environment\": \"20世纪50年代的巴黎豪华公寓内。暖黄色的钨丝灯光，天鹅绒窗帘，空气中弥漫着淡淡的玫瑰香气。光线透过窗户，在尘埃中形成光束，充满电影感。\",\n    \"background_music\": \"缓慢、略带悬疑的法式香颂爵士乐，以钢琴和萨克斯为主。节奏在女人转身时稍微加快，结尾回归平静。\",\n    \"camera_language\": \"开场长焦镜头，由虚到实。涂口红时使用微距特写，展现膏体质感。女人转身时使用一个平滑的弧形跟拍镜头。结尾是固定机位的特写镜头。\",\n    \"mood_atmosphere\": \"神秘、优雅、复古、叙事感强。色调为温暖的琥珀色和深紫色，营造出一种经典老电影的氛围。\"\n  },\n  {\n    \"title\": \"提示词2：动感活力型 - 《色彩节拍》\",\n    \"timeline\": {\n      \"0-3s\": \"画面以快速闪回开始：紫色天鹅绒布料、金色闪粉、粉色玫瑰花瓣快速切换。随着一个强劲的鼓点，YSL口红从屏幕上方垂直落下，精准地立在中央。\",\n      \"3-6s\": \"口红高速旋转，周围的玫瑰花瓣和金色闪粉被气流卷起，形成一个多彩的旋涡。每一次旋转，背景颜色都在霓虹粉、电光紫、亮金色之间快速切换。\",\n      \"6-9s\": \"一位时尚模特的脸部特写切入，她随着音乐节奏眨眼，嘴唇做出亲吻的动作。口红的颜色瞬间“跳跃”到她的嘴唇上，呈现出完美的妆效。\",\n      \"9-12s\": \"模特露出自信的微笑，镜头快速拉远，她和三个不同肤色的模特一起在闪烁的霓虹灯背景下跳舞，手中都拿着同款口红。画面定格在YSL的logo上。\",\n    },\n    \"character_subject\": \"一位充满活力的年轻模特，有着锐利的眼神和大胆的发型（例如粉色短发）。她穿着亮片夹克，表情自信、俏皮，富有感染力。\",\n    \"action_description\": \"口红掉落 (↓) → 高速旋转 (↻) → 色彩跳跃 (→ 模特嘴唇) → 模特眨眼亲吻 (⊙ → ɔ) → 集体舞蹈 ( विभिन्न दिशाओं में ↑↓)\",\n    \"dialogue_sound\": \"强劲的电子鼓点声，物体高速旋转的“嗖嗖”声，色彩切换时的“唰”声特效，结尾是女孩们自信的笑声。\",\n    \"background_environment\": \"抽象的数字空间或时尚摄影棚。背景是不断变化的LED屏幕，显示着高饱和度的色彩和动态几何图形。光线是频闪的霓虹灯效。\",\n    \"background_music\": \"节奏感强烈的电子舞曲（EDM）或K-Pop风格音乐，充满合成器音效和重低音节拍。\",\n    \"camera_language\": \"大量的快速剪辑、跳切。使用GoPro或手持摄影的视角来增强动感。旋转镜头（Dutch Angle）和快速推拉镜头交替使用。\",\n    \"mood_atmosphere\": \"现代、动感、时尚、活力四射。色调鲜艳、高对比度，节奏明快，充满视觉冲击力。\"\n  },\n  {\n    \"title\": \"提示词3：情感温馨型 - 《母亲的梳妆台》\",\n    \"timeline\": {\n      \"0-3s\": \"清晨的阳光透过百叶窗，洒在一个布满岁月痕迹的木质梳妆台上。一只年轻的手轻轻拂去梳妆台上的灰尘，拿起一支崭新的YSL口红。\",\n      \"3-6s\": \"女孩走到正在镜前梳理白发的母亲身后，温柔地对她微笑。她打开口红，将它递给母亲。母亲眼中流露出惊喜和慈爱。\",\n      \"6-9s\": \"母亲接过口红，在女儿的帮助下，小心翼翼地涂在嘴唇上。镜子中映出两代人紧靠在一起的脸庞，母亲的脸上泛起年轻时的光彩。\",\n      \"9-12s\": \"女儿轻轻拥抱母亲，阳光将她们的轮廓镀上一层金边。镜头缓缓上移，聚焦于梳妆台上的口红，旁边放着一张母亲年轻时的黑白照片。\"\n    },\n    \"character_subject\": \"一位20多岁的女儿，穿着舒适的棉质家居服，眼神温柔；一位60多岁的母亲，头发花白，面带慈祥的皱纹。她们的互动自然而充满爱意。\",\n    \"action_description\": \"拂去灰尘 (→) → 递出口红 (→) → 协助涂抹 (↗) → 拥抱 (⊂⊃) → 镜头上摇 (↑)\",\n    \"dialogue_sound\": \"女儿轻声说：“妈妈，试试这个颜色，很适合您。” 母亲发出温柔的笑声。背景有清晨的鸟鸣和风吹动窗帘的沙沙声。\",\n    \"background_environment\": \"一个温馨、充满阳光的卧室。房间布置简约而有生活气息，有旧照片、书籍和一瓶插着鲜花的玻璃瓶。光线是柔和的自然光。\",\n    \"background_music\": \"轻柔的钢琴独奏或木吉他民谣，旋律温暖、舒缓，能触动人心。音乐在高潮部分（拥抱时）稍微加强，结尾回归平静。\",\n    \"camera_language\": \"多使用固定机位和缓慢的推镜。过肩镜头展现母女间的互动。特写镜头捕捉她们的眼神交流和手部动作。结尾是一个缓慢的摇镜。\",\n    \"mood_atmosphere\": \"温馨、感人、治愈、真实。色调是温暖的自然光色调，整体节奏舒缓，强调情感的真实流露。\"\n  },\n  {\n    \"title\": \"提示词4：商业广告型 - 《奢华定义》\",\n    \"timeline\": {\n      \"0-3s\": \"画面全黑，一声清脆的响指后，一束聚光灯打下，YSL口红从紫色丝绸中缓缓升起，金色外壳反射出耀眼光芒。\",\n      \"3-6s\": \"口红自动旋开，膏体表面凝结着微小的水珠。一颗水珠沿着膏体优雅滑落，特写镜头展现其极致丝滑的质地。背景的金色闪粉像星辰一样流动。\",\n      \"6-9s\": \"镜头切换，口红膏体在一片纯黑的背景中划过，留下一道饱满、平滑的紫红色轨迹，如同艺术家的笔触。轨迹末端幻化成YSL的logo。\",\n      \"9-12s\": \"口红最终优雅地立在屏幕中央，周围环绕着漂浮的玫瑰花瓣。屏幕底部出现产品系列名称和标语：“YSL ROUGE PUR COUTURE. THE BOLDNESS.”\",\n    },\n    \"character_subject\": \"无人物角色，主角是YSL口红本身。它被赋予了生命感，动作精准、优雅，展现出无与伦比的奢华感。\",\n    \"action_description\": \"口红上升 (↑) → 自动旋开 (↻) → 水珠滑落 (↓) → 划出轨迹 (→) → 幻化Logo (✨)\",\n    \"dialogue_sound\": \"开场的响指声清脆有力。产品升起时有轻微的机械声。水珠滑落时有放大的、如水晶般清澈的滴水声。结尾是深沉、性感的女性画外音说出品牌标语。\",\n    \"background_environment\": \"极简的抽象空间。主要由高品质的紫色天鹅绒、流动的液态金属和纯黑背景构成。光线是精准控制的商业聚光灯，突出产品的轮廓和质感。\",\n    \"background_music\": \"大气、现代的管弦乐，混合了电子元素。音乐节奏随着产品的展示而层层递进，在高潮部分达到顶峰，结尾有力地收束。\",\n    \"camera_language\": \"大量使用微距和高速摄影机拍摄。围绕产品进行360度弧形轨道拍摄。使用升格镜头（慢动作）来强调水珠滑落和膏体划过的细节。\",\n    \"mood_atmosphere\": \"奢华、高端、精致、极简。色调以黑、金、紫为主，对比强烈，画面干净利落，充满高级感和视觉冲击力。\"\n  },\n  {\n    \"title\": \"提示词5：艺术实验型 - 《色彩熔融》\",\n    \"timeline\": {\n      \"0-3s\": \"在一个纯白色的超现实空间中，YSL口红像纪念碑一样矗立。天空开始下起粉色的玫瑰花瓣雨，花瓣接触到口红表面后，瞬间融化成液体。\",\n      \"3-6s\": \"融化的花瓣液体（紫红色）与地面上的金色闪粉液体混合，形成不断变化的、类似大理石纹理的抽象图案，缓缓流动、扩展。\",\n      \"6-9s\": \"镜头潜入这片色彩的“海洋”中，我们看到口红的金色外壳在其中沉浮、旋转，像一艘航行在抽象宇宙中的飞船。周围是色彩的气泡和光带。\",\n      \"9-12s\": \"镜头从液体中升起，整个空间已经被美丽的色彩纹理覆盖。口红最终停在漩涡的中心，画面定格，宛如一幅完成后期的抽象表现主义画作。\"\n    },\n    \"character_subject\": \"没有传统意义上的角色。口红、花瓣、闪粉都是参与这场色彩演变的“演员”。\",\n    \"action_description\": \"花瓣融化 (💧) → 色彩混合流动 (↝) → 口红外壳沉浮 (↑↓↻) → 画面静止 (■)\",\n    \"dialogue_sound\": \"环境声是持续的、低沉的嗡鸣声（drone sound）。花瓣融化时有轻微的“嘶嘶”声和液体冒泡的声音。整体声音设计空灵而有空间感。\",\n    \"background_environment\": \"一个无限延伸的纯白空间，类似艺术馆或梦境。没有明确的光源，整个空间均匀发光。物理规律被打破，液体可以像烟雾一样流动。\",\n    \"background_music\": \"氛围音乐（Ambient Music）或实验电子乐，没有明显的旋律和节奏，由合成器音色和音效构成，营造出一种冥想、迷幻的氛围。\",\n    \"camera_language\": \"镜头运动非常缓慢、流畅，如同在失重环境中漂浮。使用鱼眼镜头或广角镜头来创造奇异的视觉畸变。大量的俯瞰镜头和穿越镜头。\",\n    \"mood_atmosphere\": \"超现实、抽象、迷幻、富有艺术感。色调从纯白过渡到斑斓的流体色彩，节奏缓慢，旨在创造一种沉浸式的、非传统的视觉体验。\"\n  }\n]\n```"
            },
            "logprobs": null,
            "finish_reason": "stop"
        }
    ],
    "usage": {
        "prompt_tokens": 687,
        "completion_tokens": 3097,
        "total_tokens": 3784,
        "prompt_tokens_details": {
            "cached_tokens": 0,
            "text_tokens": 429,
            "audio_tokens": 0,
            "image_tokens": 0
        },
        "completion_tokens_details": {
            "text_tokens": 0,
            "audio_tokens": 0,
            "reasoning_tokens": 90
        },
        "input_tokens": 0,
        "output_tokens": 0,
        "input_tokens_details": null,
        "output_tokens_details": null,
        "claude_cache_creation_5_m_tokens": 0,
        "claude_cache_creation_1_h_tokens": 0
    },
    "system_fingerprint": null
}

然后去分析一下这个 content的返回结果  ```json 里面有这个json的格式隔开，里面是这个json化的提示词，

这个页面设计是，在 视频描述 个旁边有个按钮，一键生成提示词，然后点了之后转圈圈提示用户在请求，逻辑就是执行上面这个这个 两个接口，获取这个大模型的输出之后，对结果进行解析，然后出来一个弹窗，展示这5个提示词，当用户选择一个确定之后，这个视频提示词输入框就变成这个提示词了