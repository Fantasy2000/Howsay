
import { ModelConfig, Tool, Agent, LeaderboardEntry, PromptTemplate } from './types';

export const APP_LOGO = "https://www.aiyjs.com/wp-content/uploads/2025/11/1763775258-howsay.webp";

// Alibaba DashScope Key provided by user (Backend proxy recommended for prod)
export const BUILTIN_API_KEY = "sk-103c4d492a314bd9a125286ff77cd087";

export const AVAILABLE_MODELS: ModelConfig[] = [
  // --- Domestic (China) ---
  {
    id: 'deepseek', 
    name: 'DeepSeek V3',
    provider: 'deepseek', 
    description: '深度求索 | 国产最强',
    icon: '🦈',
    url: 'https://chat.deepseek.com', 
    region: 'domestic',
    type: 'api-supported',
    iframeBlocked: true 
  },
  {
    id: 'qwen',
    name: '通义千问',
    provider: 'alibaba',
    description: '阿里巴巴 | 全能模型',
    icon: '☁️',
    url: 'https://tongyi.aliyun.com',
    region: 'domestic',
    type: 'api-supported',
    iframeBlocked: true
  },
  {
    id: 'yuanbao',
    name: '腾讯元宝',
    provider: 'tencent',
    description: '腾讯 | 全能助手',
    icon: '💰',
    url: 'https://yuanbao.tencent.com/',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'tiangong',
    name: '天工 AI',
    provider: 'kunlun',
    description: '昆仑万维 | 搜索增强',
    icon: '🌌',
    url: 'https://search.tiangong.cn/',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'xinghuo',
    name: '讯飞星火',
    provider: 'iflytek',
    description: '科大讯飞 | 语音交互',
    icon: '🔥',
    url: 'https://xinghuo.xfyun.cn/',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'sensechat',
    name: '商汤商量',
    provider: 'sensetime',
    description: '商汤科技 | 领先大模型',
    icon: '🤖',
    url: 'https://chat.sensetime.com/',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'baichuan',
    name: '百小应',
    provider: 'baichuan',
    description: '百川智能 | 医疗百科',
    icon: '⛰️',
    url: 'https://ying.baichuan-ai.com/chat',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'doubao',
    name: '豆包',
    provider: 'bytedance',
    description: '字节跳动 | 智能助手',
    icon: '📦',
    url: 'https://doubao.com',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'kimi',
    name: 'Kimi 助手',
    provider: 'moonshot',
    description: '月之暗面 | 长文本专家',
    icon: '🌙',
    url: 'https://kimi.moonshot.cn',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'wenxin',
    name: '文心一言',
    provider: 'baidu',
    description: '百度 | 知识增强',
    icon: '🐼',
    url: 'https://yiyan.baidu.com',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'zhipu',
    name: '智谱清言',
    provider: 'zhipu',
    description: '智谱AI | 基座模型',
    icon: '🧠',
    url: 'https://chatglm.cn',
    region: 'domestic',
    type: 'web-only',
    iframeBlocked: false
  },
  
  // --- International (API & Web) ---
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5',
    provider: 'google',
    description: 'Google | 多模态',
    icon: '✨',
    url: 'https://gemini.google.com',
    region: 'international',
    type: 'api-supported', 
    iframeBlocked: false
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT-4o',
    provider: 'openai',
    description: 'OpenAI | 行业标杆',
    icon: '🟢',
    url: 'https://chatgpt.com',
    region: 'international',
    type: 'web-only', // Configurable to API via settings
    iframeBlocked: false
  },
  {
    id: 'claude',
    name: 'Claude 3.5',
    provider: 'anthropic',
    description: 'Anthropic | 拟人高智商',
    icon: '🟠',
    url: 'https://claude.ai',
    region: 'international',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'grok',
    name: 'Grok 3',
    provider: 'xai',
    description: 'xAI | 实时推特信息',
    icon: '🚀',
    url: 'https://x.ai',
    region: 'international',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'llama',
    name: 'Llama 3.1',
    provider: 'meta',
    description: 'Meta | 开源最强',
    icon: '🦙',
    url: 'https://www.meta.ai',
    region: 'international',
    type: 'web-only',
    iframeBlocked: false
  },
  {
    id: 'copilot',
    name: 'Copilot',
    provider: 'microsoft',
    description: 'Microsoft | 办公助手',
    icon: '✈️',
    url: 'https://copilot.microsoft.com',
    region: 'international',
    type: 'web-only',
    iframeBlocked: false
  }
];

// Helper to generate ID
const uuid = () => Math.random().toString(36).substring(2, 15);

export const TOOLS_DB: Tool[] = [
    // --- 提示词工具 (Prompt Tools) ---
    { id: uuid(), category: 'prompt-tool', name: 'icoloring', description: '图转文工具', url: 'https://icoloring.ai/zh/image-to-prompt', icon: '🎨' },
    { id: uuid(), category: 'prompt-tool', name: 'ImagePrompt', description: '专业图转文', url: 'http://imageprompt.org/', icon: '🖼️' },
    { id: uuid(), category: 'prompt-tool', name: 'ImgEx', description: '智能图转提示词', url: 'https://imgex.ai/', icon: '🔍' },
    { id: uuid(), category: 'prompt-tool', name: 'FlowGPT', description: '丰富的提示词社区', url: 'https://flowgpt.com/', icon: '🌊', isHot: true },
    { id: uuid(), category: 'prompt-tool', name: 'AiShort', description: 'ChatGPT快捷指令', url: 'https://www.aishort.top/', icon: '⚡' },
    { id: uuid(), category: 'prompt-tool', name: 'PromptBase', description: '提示词交易市场', url: 'https://promptbase.com/', icon: '💰' },
    { id: uuid(), category: 'prompt-tool', name: 'TipTip', description: 'AIGC提示词共享', url: 'https://tiptip.art/', icon: '💡' },
    { id: uuid(), category: 'prompt-tool', name: 'PromptPilot', description: '全链路提示优化', url: 'https://promptpilot.volcengine.com/home', icon: '✈️' },
    { id: uuid(), category: 'prompt-tool', name: 'AIPromptGen', description: '精准提示词生成器', url: 'https://www.aipromptgenerator.net/zh', icon: '⚙️' },
    { id: uuid(), category: 'prompt-tool', name: 'Google Prompt', description: '谷歌官方词库', url: 'https://cloud.google.com/vertex-ai/generative-ai/docs/prompt-gallery', icon: '🇬' },
    { id: uuid(), category: 'prompt-tool', name: 'OpenArt', description: '免费提示词指南', url: 'https://openart.ai/promptbook', icon: '📖' },
    { id: uuid(), category: 'prompt-tool', name: 'PromptHero', description: '全平台提示词', url: 'https://prompthero.com/', icon: '🦸' },
    { id: uuid(), category: 'prompt-tool', name: 'YPrompt', description: '开源提示词管理', url: 'https://github.com/fish2018/YPrompt', icon: '🐙' },

    // --- 知识库 (Knowledge) ---
    { id: uuid(), category: 'knowledge', name: 'FastGPT', description: '开源知识库构建平台', url: 'https://fastgpt.cn/zh', icon: '🚀', isHot: true },
    { id: uuid(), category: 'knowledge', name: 'ima', description: '腾讯AI智能工作台', url: 'https://ima.qq.com/', icon: '🐧' },
    { id: uuid(), category: 'knowledge', name: 'Obsidian', description: '强大的本地知识库', url: 'https://obsidian.md/', icon: '💎' },
    { id: uuid(), category: 'knowledge', name: 'RAGFlow', description: '基于大模型的RAG', url: 'https://ragflow.io/', icon: '🌊' },
    { id: uuid(), category: 'knowledge', name: 'MaxKB', description: '飞致云开源问答系统', url: 'https://maxkb.cn/', icon: '🤖' },
    { id: uuid(), category: 'knowledge', name: 'CherryStudio', description: '多模型统一调度', url: 'https://www.cherry-ai.com/', icon: '🍒' },
    { id: uuid(), category: 'knowledge', name: 'Dify', description: '知识库与工作流', url: 'https://dify.ai/zh', icon: '🔧' },
    { id: uuid(), category: 'knowledge', name: 'Notion', description: 'All-in-One笔记', url: 'https://www.notion.so/', icon: '📓' },
    { id: uuid(), category: 'knowledge', name: 'Get笔记', description: '得到团队AI笔记', url: 'https://www.biji.com/', icon: '💡' },
    { id: uuid(), category: 'knowledge', name: 'AnythingLLM', description: '专属私有知识库', url: 'https://anythingllm.com/', icon: '📦' },
    { id: uuid(), category: 'knowledge', name: 'LangChain', description: 'LLM开发框架', url: 'https://python.langchain.ac.cn/', icon: '🦜' },
    { id: uuid(), category: 'knowledge', name: 'PandaWiki', description: 'AI驱动开源知识库', url: 'https://pandawiki.docs.baizhi.cloud/', icon: '🐼' },

    // --- 智能体平台 (Agents) ---
    { id: uuid(), category: 'agent-platform', name: 'Coze', description: '扣子工作流平台', url: 'https://space.coze.cn/', icon: '🧶', isHot: true },
    { id: uuid(), category: 'agent-platform', name: 'Lovart', description: '设计类智能体', url: 'https://www.lovart.ai/', icon: '🎨' },
    { id: uuid(), category: 'agent-platform', name: 'Manus', description: '通用型Agent', url: 'https://manusai.in/zh/', icon: '🦋' },
    { id: uuid(), category: 'agent-platform', name: 'Dify', description: 'Agentic AI开发', url: 'https://dify.ai/zh', icon: '🛠️' },
    { id: uuid(), category: 'agent-platform', name: 'n8n', description: '工作流自动化', url: 'https://n8n.io/', icon: '🔄' },
    { id: uuid(), category: 'agent-platform', name: 'AutoGen', description: '微软多代理框架', url: 'https://microsoft.github.io/autogen/', icon: '🤖' },
    { id: uuid(), category: 'agent-platform', name: 'CrewAI', description: 'AI团队协作', url: 'https://crewai.org.cn/', icon: '👥' },
    { id: uuid(), category: 'agent-platform', name: 'AutoGPT', description: '自主AI代理', url: 'https://autogpt.org.cn/', icon: '🧠' },
    { id: uuid(), category: 'agent-platform', name: 'LlamaIndex', description: '数据框架', url: 'https://www.llamaindex.ai/', icon: '🦙' },
    { id: uuid(), category: 'agent-platform', name: '天工Skywork', description: '昆仑万维Agent', url: 'https://skyworko1.tiangong.cn/', icon: '🌌' },
    { id: uuid(), category: 'agent-platform', name: 'Suna', description: '通用AI Agent', url: 'https://www.suna.so/', icon: '🌞' },
    { id: uuid(), category: 'agent-platform', name: 'Minimax', description: 'Minimax Agents', url: 'https://agent.minimaxi.com/', icon: 'Ⓜ️' },
    { id: uuid(), category: 'agent-platform', name: 'Bisheng', description: '必胜应用开发', url: 'https://bisheng.dataelem.com/', icon: '📝' },

    // --- 表格处理 (Spreadsheet) ---
    { id: uuid(), category: 'spreadsheet', name: '小浣熊', description: '商汤数据分析', url: 'https://www.xiaohuanxiong.com/', icon: '🦝' },
    { id: uuid(), category: 'spreadsheet', name: 'ChatExcel', description: '聊天处理表格', url: 'https://www.chatexcel.com/', icon: '📊', isHot: true },
    { id: uuid(), category: 'spreadsheet', name: '维格云', description: 'AI智能表格', url: 'https://vika.cn/', icon: '🧊' },
    { id: uuid(), category: 'spreadsheet', name: 'Ajelix', description: 'Excel AI助手', url: 'https://ajelix.com/', icon: '📑' },
    { id: uuid(), category: 'spreadsheet', name: '北极九章', description: 'DataGPT引擎', url: 'https://datarc.cn/', icon: '🧭' },
    { id: uuid(), category: 'spreadsheet', name: 'WPS AI', description: '智能表格处理', url: 'https://ai.wps.cn/', icon: '📝' },
    { id: uuid(), category: 'spreadsheet', name: '飞书表格', description: '多维表格', url: 'https://www.feishu.cn/product/base', icon: '🐦' },
    { id: uuid(), category: 'spreadsheet', name: 'FlowUs', description: '息流All in One', url: 'https://flowus.cn/', icon: '🌊' },
    { id: uuid(), category: 'spreadsheet', name: 'Airtable', description: '在线关系数据库', url: 'https://airtable.com/', icon: '🗃️' },
    { id: uuid(), category: 'spreadsheet', name: '语雀', description: '阿里知识库表格', url: 'https://www.yuque.com/', icon: '🐦' },
    { id: uuid(), category: 'spreadsheet', name: '匡优Excel', description: 'AI数据分析', url: 'https://excel.kyou.ltd/', icon: '📈' },
    { id: uuid(), category: 'spreadsheet', name: '爱图表', description: '智能可视化', url: 'https://aitubiao.com/', icon: '📉' },
    { id: uuid(), category: 'spreadsheet', name: 'AlgForce', description: 'AI生成分析报告', url: 'https://www.algforce.com/', icon: '🤖' },

    // 图像创作 (Image)
    { id: uuid(), category: 'image', name: 'Midjourney', description: '目前领先的付费AI绘画程序，托管在Discord', url: 'https://www.midjourney.com/', icon: '🎨', isHot: true },
    { id: uuid(), category: 'image', name: 'Dall-e-openai', description: 'OpenAi旗下AI绘画大模型', url: 'https://openai.com/dall-e-2', icon: '🖼️' },
    { id: uuid(), category: 'image', name: 'Firefly-adobe', description: 'Adobe公司研发的AI绘图生成器', url: 'https://www.adobe.com/products/firefly.html', icon: '🔥' },
    { id: uuid(), category: 'image', name: 'NovelAI-二次元', description: '基于Stable Diffusion开发', url: 'https://novelai.net/', icon: '🎌' },
    { id: uuid(), category: 'image', name: '通义万相-阿里', description: '阿里最新推出的AI绘画创作模型', url: 'https://tongyi.aliyun.com/wanxiang/', icon: '☁️' },
    { id: uuid(), category: 'image', name: 'whee-美图', description: '美图旗下AI绘画平台', url: 'https://www.whee.com/', icon: '💄' },
    { id: uuid(), category: 'image', name: '堆友AI-阿里', description: '阿里旗下堆友推出的多风格AI绘画生成器', url: 'https://d.design/', icon: '🖌️' },
    { id: uuid(), category: 'image', name: '即梦AI-字节', description: '字节跳动出品的ai绘图工具', url: 'https://dreamina.jianying.com/', icon: '💭' },
    { id: uuid(), category: 'image', name: 'Krea Ai-魔法', description: '实时AI图像生成', url: 'https://www.krea.ai/apps/image/realtime', icon: '⚡' },
    { id: uuid(), category: 'image', name: 'Clipdrop-魔法', description: 'AI图像编辑', url: 'https://clipdrop.co/', icon: '💧' },
    { id: uuid(), category: 'image', name: 'FLUX-一句话P图', description: '高效图像生成', url: 'https://bfl.ai/models', icon: '🛠️' },
    { id: uuid(), category: 'image', name: '可灵AI-快手', description: '快手出品', url: 'https://klingai.kuaishou.com/', icon: '📹' },
    { id: uuid(), category: 'image', name: '星流AI-Liblib', description: '星流AI是基于自研的Star-3 Alpha通用图像生成模型', url: 'https://www.xingliu.art/', icon: '🌟' },
    { id: uuid(), category: 'image', name: '悠船-MJ平替', description: 'MJ平替', url: 'https://www.youchuan.cn', icon: '⛵' },
    { id: uuid(), category: 'image', name: 'Pixart-华为', description: '华为诺亚方舟实验室开发的高效T2I模型', url: 'https://pixart-alpha.github.io/', icon: '🌺' },
    { id: uuid(), category: 'image', name: 'Stitch-设计/谷歌', description: '谷歌实验室推出的基于生成式AI工具', url: 'https://stitch.withgoogle.com/', icon: '🧵' },
    { id: uuid(), category: 'image', name: 'nano banana-P图', description: 'Google 最新发布图像生成模型', url: 'https://lmarena.ai/?ref=feizhuke.com', icon: '🍌' },
    { id: uuid(), category: 'image', name: 'Liblib-聚合平台', description: '国内模型站', url: 'https://www.liblib.art/', icon: '🐉' },
    { id: uuid(), category: 'image', name: 'Civitai-绘画社区', description: 'C站，模型下载社区', url: 'https://civitai.com/', icon: '🏛️' },
    { id: uuid(), category: 'image', name: '像素蛋糕-P图', description: '简单易用的像素级AI图片精修软件', url: 'https://www.pixcakeai.com/', icon: '🍰' },

    // 模型测评 (Eval)
    { id: uuid(), category: 'eval', name: 'MMLU', description: '大规模多任务语言理解', url: 'https://huggingface.co/datasets/openai/MMMLU', icon: '📚' },
    { id: uuid(), category: 'eval', name: 'Open LLM', description: 'HuggingFace开源榜单', url: 'https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard', icon: '📊' },
    { id: uuid(), category: 'eval', name: 'C-Eval', description: '中文大模型测评', url: 'https://cevalbenchmark.com/index_zh.html', icon: '🇨🇳' },
    { id: uuid(), category: 'eval', name: 'FlagEval', description: '大模型评测体系', url: 'https://flageval.baai.ac.cn/#/home', icon: '🚩' },
    { id: uuid(), category: 'eval', name: 'SuperCLUE', description: '中文通用大模型基准', url: 'https://www.cluebenchmarks.com/static/index.html', icon: '📈' },
    { id: uuid(), category: 'eval', name: 'AGI-Eval', description: '高考/公务员考试评测', url: 'https://agi-eval.cn/mvp/home', icon: '🎓' },
    { id: uuid(), category: 'eval', name: 'OpenCompass', description: '司南评测体系', url: 'https://rank.opencompass.org.cn/leaderboard-llm', icon: '🧭' },
    { id: uuid(), category: 'eval', name: 'MMBench', description: '多模态评测', url: 'https://mmbench.opencompass.org.cn/home', icon: '👁️' },
    { id: uuid(), category: 'eval', name: 'HELM', description: '斯坦福评测', url: 'https://crfm.stanford.edu/helm/classic/latest/', icon: '🏛️' },
    { id: uuid(), category: 'eval', name: 'LMArena', description: '大模型竞技场', url: 'https://lmarena.ai/', icon: '⚔️', isHot: true },
    { id: uuid(), category: 'eval', name: 'LLMEval3', description: 'LLM评测', url: 'http://llmeval.com/index', icon: '3️⃣' },
    { id: uuid(), category: 'eval', name: 'H2O EvalGPT', description: 'H2O评测', url: 'https://h2o.ai/platform/enterprise-h2ogpte/eval-studio/', icon: '💧' },

    // 语音克隆 (Voice)
    { id: uuid(), category: 'voice', name: 'Elevenlabs', description: '逼真的AI语音生成', url: 'https://elevenlabs.io/', icon: '🎙️', isHot: true },
    { id: uuid(), category: 'voice', name: '火山语音', description: '字节跳动语音技术', url: 'https://www.volcengine.com/product/tts', icon: '🌋' },
    { id: uuid(), category: 'voice', name: 'Azure', description: '微软语音合成', url: 'https://azure.microsoft.com/zh-cn/products/ai-services/text-to-speech/', icon: '☁️' },
    { id: uuid(), category: 'voice', name: '大饼AI-变声', description: '实时变声', url: 'https://dubbing.tech/', icon: '🥞' },
    { id: uuid(), category: 'voice', name: '讯飞听见', description: '传译', url: 'https://www.iflyrec.com/', icon: '👂' },
    { id: uuid(), category: 'voice', name: 'MemoAI', description: '合成&翻译', url: 'https://memo.ac/', icon: '📝' },
    { id: uuid(), category: 'voice', name: 'TTSmaker', description: '文转音', url: 'https://ttsmaker.com/', icon: '🔉' },
    { id: uuid(), category: 'voice', name: 'Podcast', description: 'Adobe音频编辑', url: 'https://podcast.adobe.com/', icon: '🎧' },
    { id: uuid(), category: 'voice', name: '通义听悟', description: '语音识别', url: 'https://tingwu.aliyun.com/', icon: '🤖' },
    { id: uuid(), category: 'voice', name: '剪映-克隆', description: '视频编辑与克隆', url: 'https://www.capcut.cn/', icon: '✂️' },
    { id: uuid(), category: 'voice', name: '魔音工坊', description: '配音', url: 'https://www.moyin.com/', icon: '🏭' },
    { id: uuid(), category: 'voice', name: '睿声-克隆', description: '克隆', url: 'https://www.reecho.cn/', icon: '📢' },
    { id: uuid(), category: 'voice', name: 'Minimaxi', description: '音色/克隆', url: 'https://www.minimaxi.com/', icon: 'Ⓜ️' },
    { id: uuid(), category: 'voice', name: 'Indextts2', description: 'B站/克隆', url: 'https://indextts2.org/', icon: '📺' },

    // 3D/ND 创作 (3d)
    { id: uuid(), category: '3d', name: 'Tripo3d', description: '快速生成3D模型', url: 'https://www.tripo3d.ai/', icon: '🧊' },
    { id: uuid(), category: '3d', name: 'Meshy', description: '4D创作', url: 'https://www.meshy.ai/', icon: '🕸️' },
    { id: uuid(), category: '3d', name: 'Artefacts', description: '5D创作', url: 'https://artefacts.ai/', icon: '🏺' },
    { id: uuid(), category: '3d', name: 'csm.ai', description: '6D创作', url: 'https://www.csm.ai/', icon: '📦' },
    { id: uuid(), category: '3d', name: '3dfy', description: '7D创作', url: 'https://3dfy.ai/', icon: '🎲' },
    { id: uuid(), category: '3d', name: 'LumaAI', description: '8D创作', url: 'https://captures.lumalabs.ai/imagine', icon: '💎' },
    { id: uuid(), category: '3d', name: 'Spline', description: '9D创作', url: 'https://spline.design/ai-generate', icon: '✏️' },
    { id: uuid(), category: '3d', name: 'Skybox AI', description: '10D创作', url: 'https://skybox.blockadelabs.com/', icon: '🌌' },
    { id: uuid(), category: '3d', name: 'Unity', description: '11D创作', url: 'https://unity.com/', icon: '🎮' },
    { id: uuid(), category: '3d', name: 'G3D.AI', description: '12D创作', url: 'https://g3d.ai/', icon: '🖼️' },
    { id: uuid(), category: '3d', name: 'Masterpiecestudio', description: '13D创作', url: 'https://masterpiecestudio.com/', icon: '🎨' },
    { id: uuid(), category: '3d', name: 'sudoAI', description: '14D创作', url: 'https://sudo.ai/', icon: '🦸' },

    // 数字人 (Digital)
    { id: uuid(), category: 'digital', name: 'Heygen-魔法', description: 'AI数字人视频生成', url: 'https://www.heygen.com/', icon: '🧍', isHot: true },
    { id: uuid(), category: 'digital', name: 'Rask', description: '视频翻译与配音', url: 'https://zh.rask.ai/', icon: '🗣️' },
    { id: uuid(), category: 'digital', name: 'DID', description: '照片说话', url: 'https://studio.d-id.com/', icon: '👄' },
    { id: uuid(), category: 'digital', name: '讯飞智作', description: '虚拟主播', url: 'https://peiyin.xunfei.cn/virtual-broadcasting', icon: '📺' },
    { id: uuid(), category: 'digital', name: '商汤如影', description: '商汤数字人', url: 'https://senseavatar.sensetime.com/', icon: '👤' },
    { id: uuid(), category: 'digital', name: 'Synthesia', description: 'AI视频生成', url: 'https://www.synthesia.io/', icon: '🎬' },
    { id: uuid(), category: 'digital', name: 'Kalidoface', description: '3D动捕', url: 'https://kalidoface.com/', icon: '💃' },
    { id: uuid(), category: 'digital', name: '元乙智能', description: '数字人平台', url: 'https://sv.yuanyizhineng.cn/#/login', icon: '🤖' },
    { id: uuid(), category: 'digital', name: 'Elai', description: '数字人语音形象克隆', url: 'https://elai.io/', icon: '🗣️' },
    { id: uuid(), category: 'digital', name: '闪剪', description: '智能剪辑', url: 'https://shanjian.tv/', icon: '✂️' },
    { id: uuid(), category: 'digital', name: '硅基智能', description: '数字人直播', url: 'https://website.guiji.ai/', icon: '🎥' },
    { id: uuid(), category: 'digital', name: '怪兽AI数字人', description: '数字人工具', url: 'https://www.guaishouai.com/', icon: '👾' },
    { id: uuid(), category: 'digital', name: '即构数智人', description: 'ZEGO', url: 'https://aigc.zego.im/', icon: '🧩' },
    { id: uuid(), category: 'digital', name: '曦灵-百度', description: '百度数字人', url: 'https://xiling.cloud.baidu.com/', icon: '🌞' },
    { id: uuid(), category: 'digital', name: 'Duix', description: '数字人', url: 'https://duix.ai/', icon: '👯' },
    { id: uuid(), category: 'digital', name: 'Wav2Lip-对口型', description: '唇形同步', url: 'https://sync.so/', icon: '👄' },
    { id: uuid(), category: 'digital', name: '数智人-腾讯', description: '腾讯云数字人', url: 'https://cloud.tencent.com/product/ivh', icon: '🐧' },
    { id: uuid(), category: 'digital', name: '通义星辰-阿里', description: '阿里数字人', url: 'https://tongyi.aliyun.com/xingchen/roles/twoDigit', icon: '⭐' },

    // 智能搜索 (Search)
    { id: uuid(), category: 'search', name: '秘塔 AI', description: '无广告精准搜索', url: 'https://metaso.cn', icon: '🗼', isHot: true },
    { id: uuid(), category: 'search', name: '天工 AI', description: '昆仑万维搜索引擎', url: 'https://search.tiangong.cn/', icon: '🔭' },
    { id: uuid(), category: 'search', name: 'iAsk.Ai', description: '智能问答', url: 'https://iask.ai/', icon: '🙋' },
    { id: uuid(), category: 'search', name: 'Lepton Search', description: '快速搜索', url: 'https://search.lepton.run', icon: '⚡' },
    { id: uuid(), category: 'search', name: 'Perplexity-魔法', description: 'AI搜索引擎', url: 'https://www.perplexity.ai', icon: '🔍' },
    { id: uuid(), category: 'search', name: 'You.com-魔法', description: '个性化搜索', url: 'https://you.com/', icon: '🫵' },
    { id: uuid(), category: 'search', name: 'Devv-魔法', description: '开发者搜索', url: 'https://devv.ai/', icon: '👨‍💻' },
    { id: uuid(), category: 'search', name: 'Phind-魔法', description: '编程搜索', url: 'https://www.phind.com/', icon: '🧐' },
    { id: uuid(), category: 'search', name: 'ThinkAny', description: 'AI搜索', url: 'https://thinkany.ai/', icon: '💭' },
    { id: uuid(), category: 'search', name: 'SearchGPT', description: 'OpenAI搜索原型', url: 'https://chatgpt.com/search', icon: '🧠' },
    { id: uuid(), category: 'search', name: '心流 AI', description: 'Flow', url: 'https://iflow.cn/', icon: '🌊' },
    { id: uuid(), category: 'search', name: '360AI搜索', description: '新一代答案引擎', url: 'https://so.360.com/', icon: '🛡️' },
    { id: uuid(), category: 'search', name: 'Genspark', description: 'AI Spark', url: 'https://www.genspark.ai/', icon: '✨' },
    { id: uuid(), category: 'search', name: '纳米AI搜索', description: '简洁搜索', url: 'https://so.n.cn/', icon: '🦠' },
    { id: uuid(), category: 'search', name: 'WisPaper-论文', description: '学术搜索', url: 'https://www.wispaper.ai/', icon: '🎓' },

    // 音乐生成 (Music)
    { id: uuid(), category: 'music', name: 'Suno', description: '文本生成歌曲', url: 'https://www.suno.ai/', icon: '🎵', isHot: true },
    { id: uuid(), category: 'music', name: 'Music FX', description: 'Google音乐实验', url: 'https://aitestkitchen.withgoogle.com/tools/music-fx', icon: '🎼' },
    { id: uuid(), category: 'music', name: 'Stable Audio', description: '喜马拉雅/Stability', url: 'https://audioeditor.ximalaya.com/', icon: '🎶' },
    { id: uuid(), category: 'music', name: 'AIVA', description: 'AI作曲', url: 'https://creators.aiva.ai/', icon: '🎻' },
    { id: uuid(), category: 'music', name: 'Mubert', description: '生成流媒体音乐', url: 'https://mubert.com/render', icon: '🎹' },
    { id: uuid(), category: 'music', name: 'Beatoven', description: '免版税音乐', url: 'https://sync.beatoven.ai/workspace', icon: '🎧' },
    { id: uuid(), category: 'music', name: 'TME Studio-腾讯', description: '腾讯音乐工作室', url: 'https://y.qq.com/tme_studio/', icon: '🐧' },
    { id: uuid(), category: 'music', name: 'Udio', description: '高质量音乐生成', url: 'https://udio.com/', icon: '🎤' },
    { id: uuid(), category: 'music', name: '和弦派对', description: 'LazyComposer', url: 'https://www.lazycomposer.com/introduce', icon: '🎸' },
    { id: uuid(), category: 'music', name: 'X-music', description: '网易云X工作室', url: 'https://xstudio.music.163.com/', icon: '❌' },
    { id: uuid(), category: 'music', name: 'ACE-studio', description: 'AI歌声合成', url: 'https://ace-studio.timedomain.cn/', icon: '🎤' },
    { id: uuid(), category: 'music', name: '网易天音', description: '一站式AI音乐创作', url: 'https://tianyin.music.163.com/#/', icon: '🎼' },
    { id: uuid(), category: 'music', name: '海绵音乐', description: '音乐创作', url: 'https://www.haimian.com/', icon: '🧽' },
    { id: uuid(), category: 'music', name: '音疯', description: '音乐生成', url: 'https://www.yinfeng.cn/create', icon: '🌪️' },
    { id: uuid(), category: 'music', name: 'Sonauto', description: 'AI音乐生成', url: 'https://sonauto.ai/', icon: '🚗' },
    { id: uuid(), category: 'music', name: 'Fryderyk', description: 'AI生成', url: 'https://fryderyk.ai/', icon: '🎹' },
    { id: uuid(), category: 'music', name: 'Lemonaide AI', description: 'AI音乐辅助', url: 'https://www.lemonaide.ai/download', icon: '🍋' },

    // PPT生成 (PPT)
    { id: uuid(), category: 'ppt', name: 'ChatPPT', description: '必优科技', url: 'https://www.chat-ppt.com/', icon: '📽️' },
    { id: uuid(), category: 'ppt', name: 'Boardmix', description: '博思白板', url: 'https://boardmix.cn/', icon: '⚪' },
    { id: uuid(), category: 'ppt', name: '讯飞智文', description: '文档转PPT', url: 'https://zhiwen.xfyun.cn/', icon: '📄' },
    { id: uuid(), category: 'ppt', name: 'Motiongo', description: 'PPT动画', url: 'https://motion.yoo-ai.com/', icon: '🏃' },
    { id: uuid(), category: 'ppt', name: 'AIPPT', description: 'AI生成PPT', url: 'https://www.aippt.cn/', icon: '🤖' },
    { id: uuid(), category: 'ppt', name: 'Tome', description: '叙事性PPT', url: 'https://tome.app/', icon: '📖' },
    { id: uuid(), category: 'ppt', name: 'SlidesAI', description: '幻灯片生成', url: 'https://slidesai.io/', icon: '🎞️' },
    { id: uuid(), category: 'ppt', name: 'Gamma', description: 'AI生成PPT/网页', url: 'https://gamma.app/', icon: '📊', isHot: true },
    { id: uuid(), category: 'ppt', name: 'ChatBA', description: '生成幻灯片', url: 'https://www.chatba.com/', icon: '💬' },
    { id: uuid(), category: 'ppt', name: 'Beautiful.AI', description: '美观PPT', url: 'https://www.beautiful.ai/', icon: '💅' },
    { id: uuid(), category: 'ppt', name: 'Powerpresent', description: 'PPT生成', url: 'https://powerpresent.ai/', icon: '🎁' },
    { id: uuid(), category: 'ppt', name: 'Decktopus', description: '在线演示', url: 'https://www.decktopus.com/', icon: '🐙' },
    { id: uuid(), category: 'ppt', name: 'Wonderslide', description: '幻灯片美化', url: 'https://wonderslide.com/', icon: '✨' },
    { id: uuid(), category: 'ppt', name: '万知', description: 'AI知识助手', url: 'https://www.wanzhi.com/', icon: '🧠' },
    { id: uuid(), category: 'ppt', name: 'WPS灵犀', description: 'WPS AI助手', url: 'https://copilot.wps.cn/', icon: '📝' },
    { id: uuid(), category: 'ppt', name: 'MindShow', description: '思维导图转PPT', url: 'https://www.mindshow.fun/', icon: '🧠' },
    { id: uuid(), category: 'ppt', name: '轻竹办公', description: '办公辅助', url: 'https://m.qzoffice.com/', icon: '🎋' },
    { id: uuid(), category: 'ppt', name: '彩漩ppt', description: 'PPT设计', url: 'https://caixuan.cc/', icon: '🌀' },

    // 公文写作 (Writing)
    { id: uuid(), category: 'writing', name: 'AI材料星', description: '公文素材', url: 'https://www.cailiaoxing.com/', icon: '⭐' },
    { id: uuid(), category: 'writing', name: '笔灵AI', description: '写作辅助', url: 'https://ibiling.cn/', icon: '🖊️' },
    { id: uuid(), category: 'writing', name: '秘塔写作', description: '专业写作猫', url: 'https://xiezuocat.com/', icon: '🐈' },
    { id: uuid(), category: 'writing', name: '讯飞绘文', description: '办公写作', url: 'https://turbodesk.xfyun.cn/', icon: '📑' },
    { id: uuid(), category: 'writing', name: '新华妙笔', description: '公文写作', url: 'https://miaobi.xinhuaskl.com/', icon: '✒️' },

    // 代码编程 (Code)
    { id: uuid(), category: 'code', name: 'Copilot X', description: 'GitHub', url: 'https://github.com/features/copilot', icon: '🐙' },
    { id: uuid(), category: 'code', name: 'CodeWhisperer', description: '亚马逊', url: 'https://aws.amazon.com/cn/codewhisperer/', icon: '📦' },
    { id: uuid(), category: 'code', name: 'CodeGPT', description: 'VSCode插件', url: 'https://www.codegpt.co/', icon: '💻' },
    { id: uuid(), category: 'code', name: 'Studio Bot', description: '谷歌Android Studio', url: 'https://developer.android.com/studio/preview/studio-bot', icon: '🤖' },
    { id: uuid(), category: 'code', name: 'GPT Engineer', description: '开源', url: 'https://github.com/gpt-engineer-org/gpt-engineer', icon: '🛠️' },
    { id: uuid(), category: 'code', name: 'iFlyCode-讯飞', description: '讯飞智能编程', url: 'https://iflycode.xfyun.cn/', icon: '🦅' },
    { id: uuid(), category: 'code', name: '灵码-阿里', description: '通义灵码', url: 'https://tongyi.aliyun.com/lingma/', icon: '🧙' },
    { id: uuid(), category: 'code', name: 'CodeGeeX-智谱', description: '智谱AI编程', url: 'https://codegeex.cn/zh-CN', icon: '🧬' },
    { id: uuid(), category: 'code', name: 'CodeFuse-阿里', description: '蚂蚁集团', url: 'https://codefuse.alipay.com/welcome/product', icon: '🐜' },
    { id: uuid(), category: 'code', name: 'Raccoon-商汤', description: '小浣熊', url: 'https://raccoon.sensetime.com/', icon: '🦝' },
    { id: uuid(), category: 'code', name: 'Comate-百度', description: '百度智能编码', url: 'https://comate.baidu.com/', icon: '🐻' },
    { id: uuid(), category: 'code', name: 'CodeArts-华为', description: '华为云', url: 'https://www.huaweicloud.com/product/codeartside/snap.html', icon: '☁️' },
    { id: uuid(), category: 'code', name: 'Skycode-天工', description: '天工编程', url: 'https://sky-code.singularity-ai.com/index.html#/', icon: '🌌' },
    { id: uuid(), category: 'code', name: 'MarsCode-豆包', description: '豆包代码助手', url: 'https://www.marscode.cn/', icon: '🪐' },
    { id: uuid(), category: 'code', name: 'Cursor', description: 'AI代码编辑器', url: 'https://www.cursor.com/', icon: '🖱️' },
    { id: uuid(), category: 'code', name: 'Project IDX', description: '谷歌云开发', url: 'https://idx.dev/', icon: '☁️' },
    { id: uuid(), category: 'code', name: 'Genie-Cosine', description: 'AI编程', url: 'https://cosine.sh/', icon: '🧞' },
    { id: uuid(), category: 'code', name: 'Trae-字节', description: '字节编程助手', url: 'https://www.trae.com.cn/home', icon: '🎵' },
    { id: uuid(), category: 'code', name: '文心快码', description: '百度', url: 'https://comate.baidu.com/zh', icon: '🏃' },
    { id: uuid(), category: 'code', name: 'Windsurf', description: 'Agent IDE', url: 'https://windsurf.com/', icon: '🏄' },
    { id: uuid(), category: 'code', name: 'Codex-Openai', description: '代码模型', url: 'https://openai.com/index/codex-now-generally-available/', icon: '📜' },
    { id: uuid(), category: 'code', name: 'Antigravity', description: '谷歌', url: 'https://antigravity.google/', icon: '🚀' },

    // 智能总结 (Summary)
    { id: uuid(), category: 'summary', name: 'AcrobatAI', description: 'Adobe PDF助手', url: 'https://www.adobe.com/acrobat/generative-ai-pdf.html', icon: '📕' },
    { id: uuid(), category: 'summary', name: 'Claude2-文档', description: '长文本分析', url: 'https://claude.ai/', icon: '🟠' },
    { id: uuid(), category: 'summary', name: 'Humata', description: '文档对话', url: 'https://www.humata.ai/', icon: '📄' },
    { id: uuid(), category: 'summary', name: 'ChatPDF', description: 'PDF对话', url: 'https://www.chatpdf.com/', icon: '📑' },
    { id: uuid(), category: 'summary', name: 'ChatDOC', description: '文档分析', url: 'https://chatdoc.com/', icon: '📂' },
    { id: uuid(), category: 'summary', name: '有道速读', description: '网易有道', url: 'https://read.youdao.com/', icon: '📖' },
    { id: uuid(), category: 'summary', name: 'WPS AI-文档', description: 'WPS智能办公', url: 'https://ai.wps.cn/', icon: '📝' },
    { id: uuid(), category: 'summary', name: '通义智文', description: '阿里文档', url: 'https://tongyi.aliyun.com/zhiwen', icon: '☁️' },
    { id: uuid(), category: 'summary', name: '星火科研', description: '讯飞科研', url: 'https://paperlogin.iflytek.com/', icon: '🔥' },
    { id: uuid(), category: 'summary', name: '云一朵', description: '百度网盘', url: 'https://pan.baidu.com/aipan/welcome', icon: '☁️' },
    { id: uuid(), category: 'summary', name: 'ChatPaper', description: '论文对话', url: 'https://chatwithpaper.org/', icon: '📜' },
    { id: uuid(), category: 'summary', name: '通义听悟', description: '音频转写', url: 'https://tingwu.aliyun.com/home', icon: '👂' },
    { id: uuid(), category: 'summary', name: 'BibiGPT', description: 'B站视频总结', url: 'https://bibigpt.co/r/AIGCCN', icon: '📺' },
    { id: uuid(), category: 'summary', name: '腾讯会议', description: '会议智能总结', url: 'https://meeting.tencent.com/ai/', icon: '🐧' },
    { id: uuid(), category: 'summary', name: '万知AI', description: '知识管理', url: 'https://www.wanzhi.com/', icon: '🧠' },
    { id: uuid(), category: 'summary', name: '印象AI', description: '印象笔记', url: 'https://www.yinxiang.com/about/yxai-yxbj/', icon: '🐘' },
    { id: uuid(), category: 'summary', name: 'Quivr', description: '第二大脑', url: 'http://www.quivr.com/', icon: '🧠' },
    { id: uuid(), category: 'summary', name: 'Txyz', description: '科研搜索', url: 'https://www.txyz.ai/', icon: '🧪' },
    { id: uuid(), category: 'summary', name: 'Craft AI', description: '文档助手', url: 'https://www.craft.do/', icon: '✍️' },

    // 视频生成 (Video)
    { id: uuid(), category: 'video', name: 'Runway', description: 'Gen-2视频生成', url: 'https://runwayml.com/', icon: '🎞️', isHot: true },
    { id: uuid(), category: 'video', name: 'Pika', description: 'AI视频制作', url: 'https://pika.art/', icon: '🐇' },
    { id: uuid(), category: 'video', name: 'PixVerse', description: '爱诗科技', url: 'https://pai.video/onboard', icon: '🎬' },
    { id: uuid(), category: 'video', name: 'SVD', description: 'Stable Video Diffusion', url: 'https://www.stablevideo.com/', icon: '📹' },
    { id: uuid(), category: 'video', name: 'Sora-OpenAI', description: 'OpenAI视频模型', url: 'https://openai.com/sora', icon: '🎥' },
    { id: uuid(), category: 'video', name: 'Genmo', description: '视频生成', url: 'https://www.genmo.ai/', icon: '🌪️' },
    { id: uuid(), category: 'video', name: 'AnimateDiff', description: '开源生成', url: 'https://huggingface.co/spaces/guoyww/AnimateDiff', icon: '📉' },
    { id: uuid(), category: 'video', name: 'Wonder Studio', description: '动态捕捉', url: 'https://www.wonderdynamics.com/', icon: '🌟' },
    { id: uuid(), category: 'video', name: 'Dreanima', description: '字节/综合', url: 'https://dreamina.jianying.com/ai-tool/home', icon: '💭' },
    { id: uuid(), category: 'video', name: 'Captions', description: '剪辑', url: 'https://www.captions.ai/', icon: '✂️' },
    { id: uuid(), category: 'video', name: 'FunClip', description: '阿里/剪辑', url: 'https://modelscope.cn/studios/iic/funasr_app_clipvideo/summary', icon: '😊' },
    { id: uuid(), category: 'video', name: '一帧秒创', description: '剪辑', url: 'https://aigc.yizhentv.com/', icon: '⚡' },
    { id: uuid(), category: 'video', name: '智谱清影', description: '中文视频生成', url: 'https://chatglm.cn/video', icon: '📽️' },
    { id: uuid(), category: 'video', name: '可灵-快手', description: '快手视频生成', url: 'https://kling.kuaishou.com/', icon: '📹' },
    { id: uuid(), category: 'video', name: 'Viggle', description: '仿拍', url: 'https://viggle.ai/', icon: '🕺' },
    { id: uuid(), category: 'video', name: 'Vimi', description: '商汤/生成', url: 'https://vimi.sensetime.com/', icon: '🎥' },
    { id: uuid(), category: 'video', name: 'Vidu', description: '参考生视频', url: 'https://www.vidu.studio/', icon: '📼' },
    { id: uuid(), category: 'video', name: '即梦', description: '字节跳动', url: 'https://jimeng.jianying.com/ai-tool/image/generate', icon: '💭' },
    { id: uuid(), category: 'video', name: '通义万相', description: '阿里视频生成', url: 'https://tongyi.aliyun.com/wanxiang/videoCreation', icon: '☁️' },
    { id: uuid(), category: 'video', name: 'Luma Dream Machine', description: '高质量视频', url: 'https://lumalabs.ai/', icon: '💤' },
    { id: uuid(), category: 'video', name: '绘镜', description: '讯飞短视频', url: 'https://typemovie.art/?', icon: '🎨' },
    { id: uuid(), category: 'video', name: '海螺AI-生成', description: '视频生成', url: 'https://hailuoai.com/', icon: '🐚' },
    { id: uuid(), category: 'video', name: '混元-腾讯', description: '腾讯视频生成', url: 'https://video.hunyuan.tencent.com/', icon: '🐧' },
    { id: uuid(), category: 'video', name: 'Kwali', description: '快手剪辑', url: 'https://kc.kuaishou.com/kwali', icon: '✂️' },
    { id: uuid(), category: 'video', name: 'Voe', description: '谷歌视频生成', url: 'https://gemini.google/overview/video-generation/?hl=zh-CN', icon: '🇬' },
    { id: uuid(), category: 'video', name: 'Hitpaw', description: '消除', url: 'https://www.hitpaw.com/hitpaw-object-remover.html', icon: '🐾' },
    { id: uuid(), category: 'video', name: 'Wan-Animate', description: '万物动画', url: 'https://huggingface.co/Wan-AI/Wan2.2-Animate-14B', icon: '🐶' },

    // 模型对话 (Chat)
    { id: uuid(), category: 'chat', name: 'DeepSeek', description: '深度求索', url: 'https://www.deepseek.com/', icon: '🦈', isHot: true },
    { id: uuid(), category: 'chat', name: 'ChatGPT', description: 'OpenAI', url: 'https://chat.openai.com/', icon: '🟢' },
    { id: uuid(), category: 'chat', name: '文心一言', description: '百度', url: 'https://yiyan.baidu.com/welcome', icon: '🐼' },
    { id: uuid(), category: 'chat', name: '智谱清言', description: '清华', url: 'https://chatglm.cn/', icon: '🧠' },
    { id: uuid(), category: 'chat', name: '星火AI', description: '讯飞', url: 'https://xinghuo.xfyun.cn/', icon: '🔥' },
    { id: uuid(), category: 'chat', name: '通义千问', description: '阿里', url: 'https://tongyi.aliyun.com/', icon: '☁️' },
    { id: uuid(), category: 'chat', name: '豆包', description: '字节', url: 'https://www.doubao.com', icon: '📦' },
    { id: uuid(), category: 'chat', name: '元宝', description: '腾讯', url: 'https://yuanbao.tencent.com/', icon: '💰' },
    { id: uuid(), category: 'chat', name: '天工AI', description: '昆仑万维', url: 'https://search.tiangong.cn/', icon: '🌌' },
    { id: uuid(), category: 'chat', name: '混元', description: '腾讯', url: 'https://hunyuan.tencent.com/', icon: '🐧' },
    { id: uuid(), category: 'chat', name: '智脑', description: '360', url: 'https://ai.360.com/', icon: '🧠' },
    { id: uuid(), category: 'chat', name: 'Gemini', description: '谷歌', url: 'https://gemini.google.com/', icon: '✨' },
    { id: uuid(), category: 'chat', name: 'Gemma', description: '谷歌开源', url: 'https://blog.google/technology/developers/gemma-open-models/', icon: '💎' },
    { id: uuid(), category: 'chat', name: 'Copilot', description: '微软', url: 'https://copilot.microsoft.com/', icon: '✈️' },
    { id: uuid(), category: 'chat', name: 'Claude', description: 'Anthropic', url: 'https://claude.ai/chat', icon: '🟠' },
    { id: uuid(), category: 'chat', name: 'Llama', description: 'Meta', url: 'https://llama2.ai/', icon: '🦙' },
    { id: uuid(), category: 'chat', name: 'Grok', description: 'xAI', url: 'https://x.ai/', icon: '🚀' },
    { id: uuid(), category: 'chat', name: 'HuggingFace', description: '社区', url: 'https://huggingface.co/', icon: '🤗' },
    { id: uuid(), category: 'chat', name: 'Poe', description: '聚合', url: 'https://poe.com/', icon: '🔮' },
    { id: uuid(), category: 'chat', name: 'Kimi', description: '月之暗面', url: 'https://kimi.moonshot.cn/', icon: '🌙' },
    { id: uuid(), category: 'chat', name: '百小应', description: '百川', url: 'https://ying.baichuan-ai.com/chat', icon: '🤖' },
    { id: uuid(), category: 'chat', name: '跃问', description: 'StepFun', url: 'https://yuewen.cn/', icon: '🦶' },
    { id: uuid(), category: 'chat', name: '海螺AI', description: 'MiniMax', url: 'https://hailuoai.com/', icon: '🐚' },
    { id: uuid(), category: 'chat', name: 'Genie', description: '世界模型', url: 'https://deepmind.google/discover/blog/genie-3-a-new-frontier-for-world-models/', icon: '🧞' },
];

export const PROMPT_LIBRARY: PromptTemplate[] = [
  {
    id: 'p1',
    title: '写作改进助手',
    scenario: '优化邮件、报告、文章',
    icon: '✍️',
    content: `作为写作改进助手，您的任务是提升文本的拼写、语法、清晰度、简洁性及整体可读性，同时拆分长句、减少重复并提供改进建议。请仅提供修正后的中文版本，避免包含说明。
请从以下文本开始编辑：[文章内容]`
  },
  {
    id: 'p2',
    title: '小红书/朋友圈文案',
    scenario: '社交媒体吸睛文案',
    icon: '✨',
    content: `请使用 Emoji 风格编辑以下段落，该风格以引人入胜的标题、每个段落中包含表情符号和在末尾添加相关标签为特点。请确保保持原文的意思。
请编辑以下文本：[您的正文内容]`
  },
  {
    id: 'p3',
    title: '邮件撰写助手',
    scenario: '商务邮件生成',
    icon: '📧',
    content: `作为邮件撰写助手，您的任务是根据我的要求，生成一封正式、礼貌且清晰的中文商务邮件。邮件需要包含明确的主题、得体的称呼、简洁的正文和标准的结束语。
请根据以下信息撰写邮件：[邮件核心内容与要求]`
  },
  {
    id: 'p4',
    title: '会议纪要整理',
    scenario: '录音/笔记转结构化纪要',
    icon: '📝',
    content: `作为会议纪要整理助手，您的任务是提炼以下文字内容，生成一份结构清晰的会议纪要。请包括会议主题、时间、参会人、决议事项、待办任务（明确负责人和截止日期）等关键要素。请使用简洁、客观的语言。
请整理以下内容：[会议记录原文]`
  },
  {
    id: 'p5',
    title: '周报生成助手',
    scenario: '工作记录转周报',
    icon: '📊',
    content: `作为周报生成助手，您的任务是根据我提供的零散工作记录，生成一份结构化的周报。周报应包含本周重点工作完成情况、遇到的问题与解决方案、下周工作计划等部分。请使用要点列表形式，语言精炼。
请根据以下工作记录生成周报：[您的本周工作列表]`
  },
  {
    id: 'p6',
    title: '短视频脚本',
    scenario: '60秒分镜脚本创作',
    icon: '🎬',
    content: `作为短视频脚本助手，您的任务是为给定的主题创作一个时长约60秒的短视频分镜脚本。脚本需要包含吸引人的开场钩子、清晰的旁白文案、对应的画面描述以及建议的BGM或音效。风格要求轻松活泼，节奏明快。
请为以下主题创作脚本：[您的视频主题]`
  },
  {
    id: 'p7',
    title: '头脑风暴助手',
    scenario: '寻找创意和灵感',
    icon: '💡',
    content: `作为头脑风暴助手，您的任务是为我的项目或问题提供至少10个富有创意的想法。请从不同角度（如技术、营销、用户体验、成本控制等）进行思考，想法不需要非常成熟，但求新颖和多样化。
请围绕以下主题进行头脑风暴：[您的项目或问题]`
  },
  {
    id: 'p8',
    title: '代码解释助手',
    scenario: '解释复杂代码逻辑',
    icon: '💻',
    content: `作为代码解释助手，您的任务是用通俗易懂的中文解释以下代码的功能、逻辑和关键步骤。请避免直接逐行翻译代码，而是概括其目的和实现方式。如果代码有潜在问题或可优化点，请一并指出。
请解释以下代码：[您的代码片段]`
  },
  {
    id: 'p9',
    title: '学习总结助手',
    scenario: '提炼长文/资料要点',
    icon: '📚',
    content: `作为学习总结助手，您的任务是阅读以下材料，并提炼出核心知识点、关键论据和最终结论。请以结构化的方式输出（如大纲或要点列表），确保内容准确、完整且易于理解。
请总结以下材料：[您的学习材料]`
  },
  {
    id: 'p10',
    title: '翻译校对助手',
    scenario: '润色机器翻译文本',
    icon: '🌍',
    content: `作为翻译校对助手，您的任务是对以下由机器翻译生成的中文文本进行润色。重点修正生硬的直译、不地道的表达和错误的语序，确保最终文本流畅、自然，符合中文表达习惯，同时忠实于原文意思。
请润色以下翻译文本：[待润色的中文文本]`
  }
];

export const DEFAULT_AGENTS: Agent[] = [];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, model: 'DeepSeek V3', elo: 1287, votes: 15420, knowledge: 95, coding: 98, creative: 90 },
  { rank: 2, model: 'Qwen Max', elo: 1275, votes: 14200, knowledge: 96, coding: 94, creative: 88 },
  { rank: 3, model: 'Gemini 2.5', elo: 1270, votes: 18900, knowledge: 94, coding: 93, creative: 96 },
  { rank: 4, model: 'GPT-4o', elo: 1265, votes: 21000, knowledge: 97, coding: 95, creative: 92 },
  { rank: 5, model: 'Claude 3.5 Sonnet', elo: 1260, votes: 13000, knowledge: 95, coding: 99, creative: 94 },
];
