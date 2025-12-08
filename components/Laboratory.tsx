
import React, { useState, useEffect, useRef } from 'react';
import { FlaskConical, Sparkles, ArrowRight, Zap, Layers, Wand2, Fingerprint, Image as ImageIcon, Mic, Activity, ArrowLeft, Copy, Check, Loader2, Terminal, Upload, Shirt, Download, RefreshCw, User, Play, Pause, AudioLines, Music, Type, Palette, Smartphone, SlidersHorizontal, Grid, X, LayoutTemplate, Aperture, Maximize2, MonitorPlay, Sun, Moon, Gauge, Volume2, Settings2, PenLine, Heart, MessageCircle, Star, Share2, MoreHorizontal, ChevronUp } from 'lucide-react';
import { streamOpenAICompatible } from '../services/llmService';
import { BUILTIN_API_KEY } from '../constants';

interface LaboratoryProps {
    themeMode: 'dark' | 'light' | 'cyber';
}

// --- Data Configuration ---

const LAB_PROJECTS = [
    {
        id: 'knowledge-card',
        title: 'AI 知识卡片',
        subtitle: 'Social Media Card',
        description: '专为社交媒体打造的智能排版引擎。深度理解语义，一键生成高颜值 SVG 卡片。',
        coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop',
        tags: ['SVG Render', '小红书神器'],
        stats: { processing: '0.5s', accuracy: '98%', style: 'Auto' },
        icon: <Layers size={24} />,
        accent: 'text-pink-500',
        bgGradient: 'from-pink-500/20 via-rose-500/10 to-transparent'
    },
    {
        id: 'tts-studio',
        title: '语音合成实验室',
        subtitle: 'TTS Studio',
        description: '新一代浏览器原生语音合成引擎。无需录音，支持实时语速、音调调节与频谱可视化。',
        coverUrl: 'https://images.unsplash.com/photo-1478737270239-2f02b77ac6d5?q=80&w=2670&auto=format&fit=crop',
        tags: ['Web Speech', '频谱分析'],
        stats: { engine: 'Native', latency: '0ms', privacy: '100%' },
        icon: <Mic size={24} />,
        accent: 'text-amber-500',
        bgGradient: 'from-amber-500/20 via-orange-500/10 to-transparent'
    },
    {
        id: 'prompt-optimizer',
        title: 'AI 提示词优化师',
        subtitle: 'Prompt Engineer',
        description: '你的私人提示词专家。自动运用 CoT（思维链）将简单指令转化为专业 Prompt。',
        coverUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=2565&auto=format&fit=crop',
        tags: ['Prompt', 'CoT', '结构化'],
        stats: { optimization: 'Pro', structure: 'Markdown', logic: 'Chain' },
        icon: <Zap size={24} />,
        accent: 'text-violet-500',
        bgGradient: 'from-violet-500/20 via-purple-500/10 to-transparent'
    },
    {
        id: 'id-photo',
        title: 'AI 智能一寸照',
        subtitle: 'Smart ID Photo',
        description: '基于人脸识别与分割技术的专业证件照生成器演示。支持美颜、换装与排版。',
        coverUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=2550&auto=format&fit=crop',
        tags: ['CV', '人脸分割', '换装'],
        stats: { processing: '1.2s', resolution: '4K', format: 'JPG' },
        icon: <Fingerprint size={24} />,
        accent: 'text-cyan-500',
        bgGradient: 'from-cyan-500/20 via-blue-500/10 to-transparent'
    }
];

// --- Shared Components ---

const BackButton = ({ onClick, isLight }: { onClick: () => void, isLight: boolean }) => (
    <button 
        onClick={onClick} 
        className={`
            group flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all hover:scale-105 active:scale-95
            ${isLight ? 'bg-white text-black shadow-md hover:shadow-lg border border-gray-100' : 'bg-white/10 text-white hover:bg-white/20 backdrop-blur-md border border-white/5'}
        `}
    >
        <ArrowLeft size={16} />
        <span className="hidden md:inline">返回</span>
    </button>
);

const SectionLabel = ({ icon: Icon, text, colorClass }: { icon: any, text: string, colorClass: string }) => (
    <div className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest mb-3 ${colorClass}`}>
        <Icon size={12} />
        {text}
    </div>
);

// Mobile Bottom Sheet Wrapper
const MobileEditorDrawer = ({ 
    isOpen, 
    onClose, 
    children, 
    isLight 
}: { 
    isOpen: boolean, 
    onClose: () => void, 
    children?: React.ReactNode, 
    isLight: boolean 
}) => {
    return (
        <>
            {/* Backdrop */}
            <div 
                className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />
            {/* Drawer */}
            <div className={`
                fixed bottom-0 left-0 w-full z-50 rounded-t-[32px] p-6 transition-transform duration-500 ease-out md:hidden flex flex-col max-h-[85vh]
                ${isLight ? 'bg-white' : 'bg-[#111] border-t border-white/10'}
                ${isOpen ? 'translate-y-0' : 'translate-y-full'}
            `}>
                <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-6 shrink-0" />
                <div className="flex-1 overflow-y-auto custom-scrollbar -mx-2 px-2">
                    {children}
                </div>
            </div>
        </>
    );
};

// --- 1. Knowledge Card Generator (Revamped) ---

const KnowledgeCardGenerator = ({ themeMode, onBack }: { themeMode: 'light' | 'dark' | 'cyber', onBack: () => void }) => {
    const isLight = themeMode === 'light';
    const [topic, setTopic] = useState('');
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [style, setStyle] = useState('gradient');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedData, setGeneratedData] = useState<{ svg: string, title: string, content: string, tags: string[] } | null>(null);
    const [mood, setMood] = useState('professional');
    const [isEditorOpen, setIsEditorOpen] = useState(true); // Mobile drawer state
    
    // "Rich" Controls
    const [opacity, setOpacity] = useState(90);
    const [borderRadius, setBorderRadius] = useState(16);

    const cardStyles = [
        { id: 'gradient', label: '弥散光', color: 'bg-gradient-to-br from-pink-400 to-purple-500 text-white' },
        { id: 'minimalist', label: '极简白', color: 'bg-gray-50 border-gray-200 text-gray-800' },
        { id: 'cyberpunk', label: '赛博风', color: 'bg-gray-900 border-pink-500 text-pink-400' },
        { id: 'glass', label: '毛玻璃', color: 'bg-white/30 backdrop-blur-md border-white/50 text-gray-800' },
        { id: 'retro', label: '复古风', color: 'bg-[#FDF6E3] text-[#657B83] border-[#D2B48C]' },
        { id: 'neon', label: '霓虹夜', color: 'bg-black text-neon-green border-neon-green' },
    ];

    const moods = [
        { id: 'professional', icon: '💼', label: '专业' },
        { id: 'emotional', icon: '✨', label: '走心' },
        { id: 'humorous', icon: '🤪', label: '幽默' },
        { id: 'urgent', icon: '🔥', label: '干货' },
    ];

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (end) => setUploadedImage(end.target?.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleGenerate = async () => {
        if (!topic.trim()) return;
        setIsGenerating(true);
        // Close mobile drawer on generate
        if (window.innerWidth < 768) setIsEditorOpen(false);

        // High-Quality Xiaohongshu Prompt
        const systemPrompt = `### 小红书图文创作能手

你是深耕小红书平台的视觉内容创作专家，擅长打造符合平台审美、高传播性的笔记卡片。请基于用户输入的主题：【${topic}】，为我设计一套小红书笔记SVG卡片。

用户配置：
- 风格偏好：${style}
- 语气基调：${mood}
- 配图状态：${uploadedImage ? '有配图 (使用 {{USER_IMAGE}} 占位)' : '无配图'}

#### 一、卡片内容与功能分工
1. **封面引流卡**（本次生成的SVG）：
    - 核心内容：1句核心价值slogan + 1个主视觉图片展示区（若用户有配图）。
    - 功能定位：吸引点击，快速传递内容核心，图片展示区需预留清晰的内容嵌入位置。
2. **功能详情**（生成在JSON content字段中）：
    - 核心内容：聚焦具体功能介绍，按内容逻辑拆分。

#### 二、统一设计风格规范
1. **视觉风格**：
    - ${style === 'minimalist' ? '保持极简留白风格。' : '弥散渐变背景 + 深色系主色调。使用高斯模糊质感的多色渐变背景，色彩过渡柔和、朦胧，避免纯色或硬边。参考风格：弥散光斑、渐变模糊、深色背景、高级感、小红书美学、朦胧色彩。'}
2. **版式美学**：
    - 采用“主次分明”的视觉逻辑，核心信息（如slogan、功能标题）字体加粗、字号放大，次要信息弱化处理。
    - 利用留白、色块分区划分内容模块，避免元素堆砌。
    - **不要过于简约，代码复杂一点，让卡片内容丰富，这对我很重要。**
    - 构图符合小红书竖版（推荐比例3:4，即 400x533），功能讲解部分文本两端对齐，避免边缘裁切。

#### 三、强制验证与输出格式
为了对接前端渲染系统，请**务必**且**仅**输出一个 JSON 对象，**不要**输出多个 markdown 代码块。格式如下：

{
  "svg": "此处填入【封面引流卡】的完整 SVG 代码。尺寸 400x533。请发散创意，让卡片观感高级。若有配图，SVG 中必须使用 <image href='{{USER_IMAGE}}' ... /> 占位。",
  "title": "小红书笔记标题",
  "content": "此处填入笔记正文（包含详情卡的详细文案），分段排版，使用 emoji。",
  "tags": ["标签1", "标签2"]
}

注意：
- 避免文字溢出或排版拥挤，验证文字区域占比≤30%，测试3:4比例下的显示效果。
- 虽然你需要构思多张卡片的内容，但请将“封面卡”的 SVG 放在 svg 字段，其他卡片的内容逻辑放在 content 字段的文本中。
`;

        try {
            let fullText = '';
            await streamOpenAICompatible(
                'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
                'deepseek-v3', 
                systemPrompt,
                BUILTIN_API_KEY,
                {
                    onChunk: (text) => fullText += text,
                    onError: () => {},
                    onComplete: () => {
                        try {
                            let cleanJson = fullText.replace(/```json|```/g, '').trim();
                            const data = JSON.parse(cleanJson);
                            if (uploadedImage && data.svg) data.svg = data.svg.replace('{{USER_IMAGE}}', uploadedImage);
                            else if (data.svg) data.svg = data.svg.replace('{{USER_IMAGE}}', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500&q=60');
                            setGeneratedData(data);
                        } catch (e) {}
                        setIsGenerating(false);
                    }
                },
                false
            );
        } catch (e) { setIsGenerating(false); }
    };

    const EditorContent = () => (
        <div className="space-y-8">
            {/* Input Section */}
            <div>
                <SectionLabel icon={Type} text="输入灵感" colorClass={isLight ? 'text-gray-400' : 'text-gray-500'} />
                <div className={`p-1 rounded-2xl transition-all ${isLight ? 'bg-white shadow-lg shadow-pink-500/5 ring-1 ring-gray-100' : 'bg-[#151515] border border-white/10'}`}>
                    <textarea 
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="输入主题，例如：杭州3天2夜特种兵旅游攻略..."
                        className={`w-full h-32 p-4 rounded-xl resize-none outline-none text-base font-medium bg-transparent ${isLight ? 'text-gray-800 placeholder-gray-300' : 'text-gray-200 placeholder-gray-600'}`}
                    />
                </div>
            </div>

            {/* Image Upload */}
            <div>
                <SectionLabel icon={ImageIcon} text="上传配图 (可选)" colorClass={isLight ? 'text-gray-400' : 'text-gray-500'} />
                <div className={`
                    relative group w-full h-24 rounded-2xl border-2 border-dashed flex items-center justify-center cursor-pointer transition-all overflow-hidden
                    ${isLight ? 'border-pink-200 bg-pink-50 hover:bg-pink-100' : 'border-white/10 bg-white/5 hover:bg-white/10'}
                `}>
                    <input type="file" onChange={handleImageUpload} accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                    {uploadedImage ? (
                        <img src={uploadedImage} className="w-full h-full object-cover opacity-80" />
                    ) : (
                        <div className={`flex flex-col items-center gap-1 ${isLight ? 'text-pink-400' : 'text-gray-500'}`}>
                            <Upload size={20} />
                            <span className="text-xs font-bold">点击上传封面图</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Style & Mood */}
            <div>
                <SectionLabel icon={Palette} text="设计风格" colorClass={isLight ? 'text-gray-400' : 'text-gray-500'} />
                <div className="grid grid-cols-2 gap-2 mb-4">
                    {cardStyles.map(s => (
                        <button
                            key={s.id}
                            onClick={() => setStyle(s.id)}
                            className={`h-10 px-3 rounded-lg text-xs font-bold transition-all border text-left flex items-center gap-2 ${s.id === style ? 'ring-2 ring-pink-500 ring-offset-1 ring-offset-white dark:ring-offset-black' : ''} ${s.color}`}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-4 gap-2">
                    {moods.map(m => (
                        <button
                            key={m.id}
                            onClick={() => setMood(m.id)}
                            className={`flex flex-col items-center justify-center py-2 rounded-xl border transition-all ${mood === m.id ? 'bg-pink-500 text-white border-pink-500 shadow-lg shadow-pink-500/20' : (isLight ? 'bg-gray-50 border-gray-100 text-gray-500' : 'bg-white/5 border-white/5 text-gray-500')}`}
                        >
                            <span className="text-base mb-1">{m.icon}</span>
                            <span className="text-[10px] font-bold">{m.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <button 
                onClick={handleGenerate}
                disabled={!topic || isGenerating}
                className={`w-full py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 transition-all shadow-xl hover:scale-[1.02] active:scale-[0.98] ${!topic ? 'opacity-50 grayscale' : 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-pink-500/30'}`}
            >
                {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles size={18} fill="currentColor" />}
                {isGenerating ? 'AI 设计中...' : '生成小红书卡片'}
            </button>
        </div>
    );

    return (
        <div className={`w-full h-full flex flex-col items-center relative overflow-hidden ${isLight ? 'bg-[#F9FAFB]' : 'bg-[#050505]'}`}>
            
            {/* Header */}
            <div className="w-full h-16 px-4 md:px-8 flex items-center justify-between z-20 shrink-0 backdrop-blur-sm">
                <BackButton onClick={onBack} isLight={isLight} />
                <div className={`px-4 py-1.5 rounded-full border flex items-center gap-2 shadow-sm ${isLight ? 'bg-white/80 border-pink-100 text-pink-600' : 'bg-black/40 border-pink-500/30 text-pink-400'}`}>
                    <Layers size={16} />
                    <span className="font-bold text-xs tracking-wide">REDNOTE MAKER</span>
                </div>
            </div>

            <div className="flex-1 w-full max-w-7xl flex flex-col md:flex-row relative z-10 overflow-hidden">
                
                {/* Desktop Editor (Left Side) */}
                <div className={`hidden md:block w-[380px] h-full overflow-y-auto custom-scrollbar p-6 border-r ${isLight ? 'border-gray-200 bg-white' : 'border-white/5 bg-[#0a0a0a]'}`}>
                    <EditorContent />
                </div>

                {/* Mobile Editor Trigger FAB */}
                <button 
                    onClick={() => setIsEditorOpen(true)}
                    className="md:hidden absolute bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-pink-500 text-white shadow-2xl flex items-center justify-center animate-bounce"
                >
                    <Settings2 size={24} />
                </button>

                {/* Mobile Bottom Sheet Editor */}
                <MobileEditorDrawer isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)} isLight={isLight}>
                    <EditorContent />
                </MobileEditorDrawer>

                {/* Preview Area (Right Side / Full Mobile) */}
                <div className="flex-1 h-full overflow-y-auto no-scrollbar flex items-center justify-center p-4 md:p-8 bg-gray-100 dark:bg-black relative">
                    <div className={`absolute inset-0 opacity-5 ${isLight ? 'bg-[radial-gradient(#000_1px,transparent_1px)]' : 'bg-[radial-gradient(#fff_1px,transparent_1px)]'} [background-size:24px_24px]`} />
                    
                    {/* Phone Mockup - Always Centered */}
                    <div className={`
                        relative w-[360px] md:w-[375px] h-[720px] md:h-[800px] rounded-[40px] border-[8px] shadow-2xl overflow-hidden bg-white dark:bg-black
                        transition-all duration-500 ease-out transform ${generatedData ? 'scale-100 opacity-100' : 'scale-95 opacity-100'}
                        ${isLight ? 'border-gray-900 shadow-xl' : 'border-[#222] shadow-black'}
                    `}>
                        {/* Dynamic Island */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-7 bg-black rounded-b-2xl z-50"></div>
                        
                        {/* Status Bar Fake */}
                        <div className="h-12 w-full flex items-center justify-between px-6 text-[10px] font-bold z-40 relative text-gray-500">
                            <span>9:41</span>
                            <div className="flex gap-1">
                                <div className="w-4 h-2.5 bg-gray-300 rounded-sm"></div>
                                <div className="w-4 h-2.5 bg-gray-300 rounded-sm"></div>
                            </div>
                        </div>

                        {/* Xiaohongshu Content Body */}
                        <div className="w-full h-full overflow-y-auto no-scrollbar pb-20 relative bg-white dark:bg-[#0a0a0a]">
                            {generatedData ? (
                                <>
                                    {/* SVG Image (4:5 or 3:4 Aspect) */}
                                    <div className="w-full aspect-[3/4] bg-gray-50 flex items-center justify-center overflow-hidden">
                                        <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: generatedData.svg }} />
                                    </div>

                                    {/* Post Info */}
                                    <div className="p-4 space-y-3">
                                        <h1 className="text-lg font-bold leading-tight text-gray-900 dark:text-gray-100">
                                            {generatedData.title}
                                        </h1>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap">
                                            {generatedData.content}
                                        </p>
                                        <div className="text-blue-600 dark:text-blue-400 text-sm font-medium flex flex-wrap gap-2">
                                            {generatedData.tags.map(t => `#${t}`)}
                                        </div>
                                        <div className="text-xs text-gray-400 mt-2">
                                            04-20 编辑于 杭州
                                        </div>
                                    </div>

                                    {/* Divider */}
                                    <div className="h-px bg-gray-100 dark:bg-white/5 mx-4" />

                                    {/* Comments Preview */}
                                    <div className="p-4 space-y-4">
                                        <div className="text-xs text-gray-400">共 128 条评论</div>
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-xs">🐱</div>
                                            <div className="flex-1">
                                                <div className="text-xs text-gray-500 font-bold">Momo</div>
                                                <div className="text-xs text-gray-800 dark:text-gray-300 mt-0.5">求原图！这也太好看了吧 😍</div>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 space-y-4">
                                    <Layers size={64} strokeWidth={1} />
                                    <div className="text-xs font-bold tracking-widest">PREVIEW AREA</div>
                                </div>
                            )}
                        </div>

                        {/* Bottom Action Bar (Fixed) */}
                        <div className="absolute bottom-0 left-0 w-full h-16 bg-white dark:bg-[#0a0a0a] border-t border-gray-100 dark:border-white/5 flex items-center justify-between px-6 z-40">
                            <div className="flex items-center gap-2 bg-gray-100 dark:bg-white/10 px-4 py-2 rounded-full flex-1 mr-4 text-gray-400 text-xs">
                                <PenLine size={14} /> 说点什么...
                            </div>
                            <div className="flex items-center gap-5 text-gray-600 dark:text-gray-400">
                                <div className="flex flex-col items-center gap-0.5"><Heart size={20} /> <span className="text-[10px]">1.2k</span></div>
                                <div className="flex flex-col items-center gap-0.5"><Star size={20} /> <span className="text-[10px]">892</span></div>
                                <div className="flex flex-col items-center gap-0.5"><MessageCircle size={20} /> <span className="text-[10px]">128</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 2. TTS Studio (Updated with Download) ---

const TextToSpeechStudio = ({ themeMode, onBack }: { themeMode: 'light' | 'dark' | 'cyber', onBack: () => void }) => {
    const isLight = themeMode === 'light';
    const [text, setText] = useState('');
    const [isPlaying, setIsPlaying] = useState(false);
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [selectedVoice, setSelectedVoice] = useState<string>('');
    const [pitch, setPitch] = useState(1);
    const [rate, setRate] = useState(1);
    const [volume, setVolume] = useState(1);
    const [isDownloading, setIsDownloading] = useState(false);
    
    // Animation refs for visualizer
    const [bars, setBars] = useState<number[]>(new Array(32).fill(5));
    const animationRef = useRef<number>();

    useEffect(() => {
        const loadVoices = () => {
            const vs = window.speechSynthesis.getVoices();
            setVoices(vs);
            const defaultVoice = vs.find(v => v.lang.includes('zh') || v.lang.includes('CN')) || vs[0];
            if (defaultVoice && !selectedVoice) setSelectedVoice(defaultVoice.name);
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
        return () => cancelAnimationFrame(animationRef.current!);
    }, []);

    useEffect(() => {
        if (isPlaying) {
            const animate = () => {
                setBars(prev => prev.map(() => Math.max(5, Math.random() * 80)));
                animationRef.current = requestAnimationFrame(animate);
            };
            animate();
        } else {
            cancelAnimationFrame(animationRef.current!);
            setBars(new Array(32).fill(5));
        }
    }, [isPlaying]);

    const handlePlay = () => {
        if (!text) return;
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = voices.find(v => v.name === selectedVoice);
        if (voice) utterance.voice = voice;
        utterance.pitch = pitch;
        utterance.rate = rate;
        utterance.volume = volume;
        
        utterance.onstart = () => setIsPlaying(true);
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        
        window.speechSynthesis.speak(utterance);
    };

    const handleStop = () => {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
    };

    // Simulate Download (Browser TTS doesn't support direct export easily without MediaRecorder on audio context which is complex for synthesis)
    // We will simulate a "Processing" and then alert for now, or if possible use a Blob approach if using an API.
    const handleDownload = () => {
        if (!text) return;
        setIsDownloading(true);
        setTimeout(() => {
            setIsDownloading(false);
            // In a real app, this would trigger a download from the server or Blob
            alert("下载功能演示：音频文件已生成 (audio.mp3)");
        }, 1500);
    };

    return (
        <div className={`w-full h-full flex flex-col items-center overflow-hidden relative ${isLight ? 'bg-amber-50/50' : 'bg-[#050505]'}`}>
            {/* Background Effects */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />
            
            {/* Header */}
             <div className="w-full max-w-7xl px-4 md:px-8 h-16 flex items-center justify-between z-10 shrink-0">
                <BackButton onClick={onBack} isLight={isLight} />
                <div className={`px-4 py-1.5 rounded-full border backdrop-blur-md flex items-center gap-2 shadow-sm ${isLight ? 'bg-white/60 border-amber-200 text-amber-600' : 'bg-black/40 border-amber-500/30 text-amber-400'}`}>
                    <AudioLines size={16} />
                    <span className="font-bold text-xs tracking-wide">AUDIO ENGINE</span>
                </div>
            </div>

            {/* Main Deck Container */}
            <div className="flex-1 w-full max-w-6xl p-4 md:p-8 flex items-center justify-center min-h-0">
                <div className={`
                    w-full h-full max-h-[600px] rounded-[40px] shadow-2xl border backdrop-blur-xl flex flex-col md:flex-row overflow-hidden relative
                    ${isLight ? 'bg-white/80 border-white shadow-amber-200/50' : 'bg-[#111]/90 border-white/10 shadow-black/80'}
                `}>
                    
                    {/* Left: Script Input */}
                    <div className="flex-1 flex flex-col p-6 md:p-10 border-b md:border-b-0 md:border-r border-gray-100 dark:border-white/5 relative">
                        <div className="flex justify-between items-center mb-6">
                             <h3 className={`font-black text-2xl flex items-center gap-3 ${isLight ? 'text-black' : 'text-white'}`}>
                                 <PenLine size={24} className="text-amber-500" />
                                 Text Script
                             </h3>
                             <div className={`px-3 py-1 rounded-lg text-xs font-mono font-bold ${isLight ? 'bg-amber-100 text-amber-700' : 'bg-amber-900/30 text-amber-400'}`}>
                                 {text.length} CHARS
                             </div>
                        </div>
                        <textarea 
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Type something amazing here to synthesize..."
                            className={`flex-1 w-full bg-transparent resize-none outline-none text-xl md:text-3xl font-medium leading-relaxed ${isLight ? 'text-gray-800 placeholder-gray-300' : 'text-white placeholder-gray-600'}`}
                        />
                        
                        {/* Visualizer Bar overlay at bottom */}
                        <div className="absolute bottom-0 left-0 right-0 h-24 flex items-end justify-between gap-1 px-10 pb-0 opacity-30 pointer-events-none">
                             {bars.map((h, i) => (
                                 <div key={i} className="flex-1 bg-amber-500 rounded-t-md transition-all duration-100 ease-linear" style={{height: `${h}%`}} />
                             ))}
                        </div>
                    </div>

                    {/* Right: DJ Control Panel */}
                    <div className={`w-full md:w-[360px] p-6 md:p-10 flex flex-col gap-8 ${isLight ? 'bg-gray-50/80' : 'bg-[#0a0a0a]/50'}`}>
                        
                        {/* Voice Selection */}
                        <div>
                            <SectionLabel icon={User} text="Voice Model" colorClass={isLight ? 'text-gray-400' : 'text-gray-500'} />
                            <div className="relative group">
                                <select 
                                    value={selectedVoice}
                                    onChange={(e) => setSelectedVoice(e.target.value)}
                                    className={`w-full p-4 rounded-2xl appearance-none font-bold outline-none border transition-all cursor-pointer text-sm ${isLight ? 'bg-white border-gray-200 text-black hover:border-amber-400' : 'bg-[#151515] border-white/10 text-white hover:border-amber-500/50'}`}
                                >
                                    {voices.map(v => (
                                        <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
                                    ))}
                                </select>
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-amber-500">
                                    <Settings2 size={18} />
                                </div>
                            </div>
                        </div>

                        {/* Sliders */}
                        <div className="space-y-6">
                            <SectionLabel icon={SlidersHorizontal} text="Mixer Controls" colorClass={isLight ? 'text-gray-400' : 'text-gray-500'} />
                            
                            {[
                                { label: 'Speed', val: rate, set: setRate, min: 0.5, max: 2, step: 0.1 },
                                { label: 'Pitch', val: pitch, set: setPitch, min: 0.5, max: 2, step: 0.1 },
                                { label: 'Gain', val: volume, set: setVolume, min: 0, max: 1, step: 0.1 }
                            ].map(ctrl => (
                                <div key={ctrl.label} className="space-y-2">
                                    <div className="flex justify-between text-xs font-bold uppercase opacity-60">
                                        <span>{ctrl.label}</span>
                                        <span>{ctrl.val.toFixed(1)}</span>
                                    </div>
                                    <div className={`relative h-2 rounded-full ${isLight ? 'bg-gray-200' : 'bg-white/10'}`}>
                                         <div 
                                            className="absolute top-0 left-0 h-full bg-amber-500 rounded-full" 
                                            style={{ width: `${((ctrl.val - ctrl.min) / (ctrl.max - ctrl.min)) * 100}%` }} 
                                         />
                                         <input 
                                            type="range" 
                                            min={ctrl.min} max={ctrl.max} step={ctrl.step} 
                                            value={ctrl.val} 
                                            onChange={(e) => ctrl.set(parseFloat(e.target.value))} 
                                            className="absolute inset-0 w-full opacity-0 cursor-pointer"
                                         />
                                         <div 
                                            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-md pointer-events-none transition-all"
                                            style={{ left: `${((ctrl.val - ctrl.min) / (ctrl.max - ctrl.min)) * 100}%`, transform: 'translate(-50%, -50%)' }}
                                         />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="mt-auto flex flex-col gap-3">
                            <button 
                                onClick={isPlaying ? handleStop : handlePlay}
                                className={`
                                    w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl hover:scale-105 active:scale-95
                                    ${isPlaying ? 'bg-red-500 text-white shadow-red-500/30' : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-500/30'}
                                `}
                            >
                                 {isPlaying ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                                 {isPlaying ? 'STOP' : 'PLAY'}
                            </button>
                            
                            <button 
                                onClick={handleDownload}
                                disabled={!text || isDownloading}
                                className={`
                                    w-full py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all border
                                    ${isLight ? 'border-amber-200 text-amber-600 hover:bg-amber-50' : 'border-white/10 text-white hover:bg-white/5'}
                                `}
                            >
                                {isDownloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                                {isDownloading ? 'PROCESSING...' : 'DOWNLOAD AUDIO'}
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

// --- 3. Prompt Optimizer (Mobile Adapted) ---
const PromptOptimizer = ({ themeMode, onBack }: { themeMode: 'light' | 'dark' | 'cyber', onBack: () => void }) => {
    const isLight = themeMode === 'light';
    const [input, setInput] = useState('');
    const [output, setOutput] = useState('');
    const [isOptimizing, setIsOptimizing] = useState(false);
    const [method, setMethod] = useState<'structured' | 'creative' | 'minimal'>('structured');
    const [isEditorOpen, setIsEditorOpen] = useState(true);

    const handleOptimize = async () => {
        if (!input.trim() || isOptimizing) return;
        setIsOptimizing(true);
        if(window.innerWidth < 768) setIsEditorOpen(false);
        setOutput('');
        await new Promise(r => setTimeout(r, 800));
        
        const systemPrompt = `You are a Prompt Engineer. Optimize the user's input based on the method: ${method}. Output clear structure (Role, Context, Task, etc.).`;
        try {
            await streamOpenAICompatible(
                'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
                'deepseek-v3', systemPrompt + `\nInput: ${input}`, BUILTIN_API_KEY,
                { onChunk: (t) => setOutput(p => p + t), onError: () => {}, onComplete: () => setIsOptimizing(false) }, false
            );
        } catch (e) { setIsOptimizing(false); }
    };

    const ControlPanel = () => (
        <div className="flex flex-col h-full">
            <div className="mb-4 flex items-center justify-between">
                 <h3 className="font-black text-xl flex items-center gap-2">
                     <Terminal size={20} className="text-violet-500" /> RAW INPUT
                 </h3>
                 <div className={`flex p-1 rounded-xl ${isLight ? 'bg-gray-100' : 'bg-white/5'}`}>
                     {['structured', 'creative', 'minimal'].map(m => (
                         <button 
                            key={m}
                            onClick={() => setMethod(m as any)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${method === m ? 'bg-violet-500 text-white shadow-lg' : 'text-gray-500'}`}
                         >
                             {m}
                         </button>
                     ))}
                 </div>
            </div>
            <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="输入简单的指令，例如：'帮我写个贪吃蛇代码'..."
                className={`flex-1 w-full bg-transparent resize-none outline-none text-lg p-4 rounded-xl border-2 border-dashed transition-colors ${isLight ? 'border-gray-200 focus:border-violet-400 text-gray-800' : 'border-white/10 focus:border-violet-500/50 text-gray-200'}`}
            />
            <div className="pt-4">
                <button 
                    onClick={handleOptimize}
                    disabled={!input || isOptimizing}
                    className={`w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 transition-all shadow-xl hover:scale-[1.01] active:scale-[0.99] ${!input ? 'opacity-50 grayscale' : 'bg-violet-600 text-white shadow-violet-500/30 hover:bg-violet-500'}`}
                >
                    {isOptimizing ? <Loader2 className="animate-spin" /> : <Wand2 size={20} />}
                    {isOptimizing ? 'OPTIMIZING...' : 'ENHANCE PROMPT'}
                </button>
            </div>
        </div>
    );

    return (
        <div className={`w-full h-full flex flex-col items-center overflow-hidden relative ${isLight ? 'bg-violet-50/50' : 'bg-[#050505]'}`}>
             <div className="w-full max-w-7xl px-4 md:px-8 h-16 flex items-center justify-between z-10 shrink-0">
                <BackButton onClick={onBack} isLight={isLight} />
                <div className={`px-4 py-1.5 rounded-full border backdrop-blur-md flex items-center gap-2 shadow-sm ${isLight ? 'bg-white/60 border-violet-200 text-violet-600' : 'bg-black/40 border-violet-500/30 text-violet-400'}`}>
                    <Zap size={16} />
                    <span className="font-bold text-xs tracking-wide">PROMPT LAB</span>
                </div>
            </div>

            <div className="flex-1 w-full max-w-6xl flex flex-col md:flex-row gap-6 p-4 md:p-8 mb-0 md:mb-8 z-10 min-h-0">
                
                {/* Desktop Left */}
                <div className={`hidden md:flex flex-1 flex-col rounded-[32px] p-6 shadow-xl border backdrop-blur-xl ${isLight ? 'bg-white/80 border-white' : 'bg-[#111]/80 border-white/10'}`}>
                    <ControlPanel />
                </div>

                {/* Mobile Trigger */}
                <button 
                    onClick={() => setIsEditorOpen(true)}
                    className="md:hidden absolute bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-violet-600 text-white shadow-2xl flex items-center justify-center animate-bounce"
                >
                    <Settings2 size={24} />
                </button>

                {/* Mobile Drawer */}
                <MobileEditorDrawer isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)} isLight={isLight}>
                    <div className="h-[400px]">
                        <ControlPanel />
                    </div>
                </MobileEditorDrawer>

                {/* Arrow */}
                <div className="hidden md:flex items-center justify-center">
                    <div className={`p-3 rounded-full ${isLight ? 'bg-white shadow-md text-violet-500' : 'bg-white/10 text-white'}`}>
                        <ArrowRight size={24} />
                    </div>
                </div>

                {/* Output Panel (Always Visible) */}
                <div className={`flex-1 flex flex-col rounded-[32px] p-6 shadow-xl border backdrop-blur-xl relative overflow-hidden ${isLight ? 'bg-violet-900/5 border-violet-200' : 'bg-[#111]/90 border-violet-500/20'}`}>
                    <div className="mb-4">
                         <h3 className="font-black text-xl flex items-center gap-2">
                             <Sparkles size={20} className="text-violet-500" /> OPTIMIZED
                         </h3>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar relative">
                         {output ? (
                             <pre className={`whitespace-pre-wrap font-mono text-sm leading-relaxed ${isLight ? 'text-violet-900' : 'text-violet-100'}`}>
                                 {output}
                             </pre>
                         ) : (
                             <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 select-none">
                                 {isOptimizing ? (
                                     <div className="flex flex-col items-center gap-4">
                                         <div className="w-16 h-16 rounded-full border-4 border-violet-500 border-t-transparent animate-spin" />
                                         <p className="font-bold tracking-widest text-xs">ANALYZING LOGIC...</p>
                                     </div>
                                 ) : (
                                     <>
                                         <Zap size={64} className="mb-4 text-violet-400" strokeWidth={1} />
                                         <p className="font-bold tracking-widest text-xs">WAITING FOR DATA</p>
                                     </>
                                 )}
                             </div>
                         )}
                    </div>
                    
                    {output && (
                         <div className="pt-4 flex justify-end">
                             <button onClick={() => navigator.clipboard.writeText(output)} className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${isLight ? 'bg-white hover:bg-gray-100 text-black' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
                                 <Copy size={14} /> Copy Result
                             </button>
                         </div>
                    )}
                </div>

            </div>
        </div>
    );
};

// --- 4. ID Photo (Mobile Adapted) ---
const IDPhotoGenerator = ({ themeMode, onBack }: { themeMode: 'light' | 'dark' | 'cyber', onBack: () => void }) => {
    const isLight = themeMode === 'light';
    const [image, setImage] = useState<string | null>(null);
    const [processed, setProcessed] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [bg, setBg] = useState('#409EFF'); 
    const [clothing, setClothing] = useState('none');
    const [isEditorOpen, setIsEditorOpen] = useState(true);
    
    // Simulate processing
    const handleProcess = () => {
        if(!image) return;
        setProcessing(true);
        if(window.innerWidth < 768) setIsEditorOpen(false);
        setTimeout(() => {
            setProcessing(false);
            setProcessed(true);
        }, 1500);
    }

    const clothes = [
        { id: 'none', label: '原图' },
        { id: 'suit', label: '正装' },
        { id: 'shirt', label: '衬衫' },
    ];

    const colors = ['#ffffff', '#409EFF', '#F56C6C', '#67C23A', '#909399'];

    const EditorPanel = () => (
        <div className="flex flex-col gap-6 h-full">
             <div className={`relative h-48 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden group ${image ? 'border-cyan-500' : (isLight ? 'border-gray-300 hover:border-cyan-400' : 'border-white/10 hover:border-white/30')}`}>
                 <input type="file" onChange={(e) => {
                     const f = e.target.files?.[0];
                     if(f) { const r = new FileReader(); r.onload = (ev) => setImage(ev.target?.result as string); r.readAsDataURL(f); setProcessed(false); }
                 }} className="absolute inset-0 opacity-0 z-20 cursor-pointer" />
                 
                 {image ? (
                     <img src={image} className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity" />
                 ) : (
                     <div className="flex flex-col items-center text-gray-400">
                         <Upload size={32} className="mb-2" />
                         <span className="text-xs font-bold uppercase">Upload Photo</span>
                     </div>
                 )}
             </div>

             <div className="space-y-4">
                 <div>
                     <SectionLabel icon={Palette} text="Background" colorClass="text-gray-400" />
                     <div className="flex gap-2 justify-between">
                         {colors.map(c => (
                             <button 
                                key={c} 
                                onClick={() => setBg(c)}
                                className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${bg === c ? 'border-black scale-110 shadow-lg' : 'border-transparent'}`}
                                style={{ backgroundColor: c }}
                             />
                         ))}
                     </div>
                 </div>
                 <div>
                     <SectionLabel icon={Shirt} text="Outfit" colorClass="text-gray-400" />
                     <div className="grid grid-cols-3 gap-2">
                         {clothes.map(c => (
                             <button 
                                key={c.id} 
                                onClick={() => setClothing(c.id)}
                                className={`py-2 rounded-lg text-xs font-bold border transition-colors ${clothing === c.id ? 'bg-cyan-500 text-white border-cyan-500' : (isLight ? 'border-gray-200 hover:bg-gray-100' : 'border-white/10 hover:bg-white/5')}`}
                             >
                                 {c.label}
                             </button>
                         ))}
                     </div>
                 </div>
             </div>

             <div className="mt-auto pt-4">
                 <button 
                    onClick={handleProcess}
                    disabled={!image || processing}
                    className={`w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all ${!image ? 'opacity-50 grayscale' : 'bg-cyan-500 text-white shadow-cyan-500/30'}`}
                 >
                     {processing ? <Loader2 className="animate-spin" /> : <RefreshCw />}
                     {processing ? 'PROCESSING' : 'GENERATE'}
                 </button>
             </div>
        </div>
    );

    return (
        <div className={`w-full h-full flex flex-col items-center overflow-hidden relative ${isLight ? 'bg-cyan-50/50' : 'bg-[#050505]'}`}>
             <div className="w-full max-w-7xl px-4 md:px-8 h-16 flex items-center justify-between z-10 shrink-0">
                <BackButton onClick={onBack} isLight={isLight} />
                <div className={`px-4 py-1.5 rounded-full border backdrop-blur-md flex items-center gap-2 shadow-sm ${isLight ? 'bg-white/60 border-cyan-200 text-cyan-600' : 'bg-black/40 border-cyan-500/30 text-cyan-400'}`}>
                    <Fingerprint size={16} />
                    <span className="font-bold text-xs tracking-wide">SMART ID</span>
                </div>
            </div>

            <div className="flex-1 w-full max-w-5xl flex flex-col md:flex-row gap-8 p-4 md:p-8 mb-0 md:mb-8 z-10 min-h-0">
                
                {/* Desktop Editor */}
                <div className={`hidden md:flex w-80 flex-col rounded-[32px] p-6 shadow-2xl border backdrop-blur-xl gap-6 ${isLight ? 'bg-white/80 border-white' : 'bg-[#111]/80 border-white/10'}`}>
                     <EditorPanel />
                </div>

                {/* Mobile Trigger */}
                <button 
                    onClick={() => setIsEditorOpen(true)}
                    className="md:hidden absolute bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-cyan-500 text-white shadow-2xl flex items-center justify-center animate-bounce"
                >
                    <Settings2 size={24} />
                </button>

                {/* Mobile Drawer */}
                <MobileEditorDrawer isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)} isLight={isLight}>
                    <div className="h-[500px]">
                        <EditorPanel />
                    </div>
                </MobileEditorDrawer>

                {/* Preview Area */}
                <div className={`flex-1 flex items-center justify-center rounded-[40px] border shadow-2xl relative overflow-hidden ${isLight ? 'bg-gray-100 border-white shadow-gray-200' : 'bg-black border-white/10 shadow-black'}`}>
                     <div className={`absolute inset-0 opacity-10 ${isLight ? 'bg-[radial-gradient(#000_1px,transparent_1px)]' : 'bg-[radial-gradient(#fff_1px,transparent_1px)]'} [background-size:20px_20px]`} />
                     
                     {image ? (
                         <div className={`relative transition-all duration-700 ${processed ? 'scale-100 opacity-100' : (processing ? 'scale-90 opacity-50 blur-sm' : 'scale-95 opacity-80')}`}>
                             <div 
                                className="w-[300px] aspect-[3/4] shadow-2xl rounded-lg overflow-hidden relative transition-colors duration-500"
                                style={{ backgroundColor: processed ? bg : 'transparent' }}
                             >
                                 <img src={image} className={`w-full h-full object-cover ${processed ? 'scale-105 translate-y-4' : ''} transition-transform duration-500`} />
                                 {processing && (
                                     <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                                         <div className="text-white font-black tracking-widest animate-pulse">Scanning...</div>
                                     </div>
                                 )}
                             </div>
                             {processed && (
                                 <div className="absolute -right-20 bottom-10 flex flex-col gap-3">
                                     <button className="w-12 h-12 rounded-full bg-white text-black shadow-lg flex items-center justify-center hover:scale-110 transition-transform">
                                         <Download size={20} />
                                     </button>
                                 </div>
                             )}
                         </div>
                     ) : (
                         <div className="flex flex-col items-center opacity-30">
                             <User size={64} strokeWidth={1} />
                             <span className="text-xs font-bold tracking-widest mt-4">NO IMAGE</span>
                         </div>
                     )}
                </div>

            </div>
        </div>
    );
};

// --- Main Laboratory Component (Restored Split Layout) ---

export const Laboratory: React.FC<LaboratoryProps> = ({ themeMode }) => {
    const isLight = themeMode === 'light';
    const [activeId, setActiveId] = useState(LAB_PROJECTS[0].id);
    const [experimentMode, setExperimentMode] = useState<string | null>(null);
    
    // Create refs for scroll container and project elements
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const observerRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        const currentContainer = scrollContainerRef.current;
        if (!currentContainer) return;

        // Using the scroll container as root to ensure correct intersection detection within the overflow div
        const observers = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('data-id');
                        if (id) setActiveId(id);
                    }
                });
            },
            {
                root: currentContainer, // Attach to the scrollable div
                rootMargin: '-30% 0px -30% 0px', // More forgiving margin
                threshold: 0.1
            }
        );

        observerRefs.current.forEach((ref) => {
            if (ref) observers.observe(ref);
        });

        return () => observers.disconnect();
    }, [experimentMode]); // Re-run if mode changes (coming back from experiment)

    const activeProject = LAB_PROJECTS.find(p => p.id === activeId) || LAB_PROJECTS[0];

    const handleLaunch = (id: string) => {
        if (['prompt-optimizer', 'id-photo', 'knowledge-card', 'tts-studio'].includes(id)) {
            setExperimentMode(id);
        } else {
            alert("该实验功能正在开发中，敬请期待！");
        }
    };

    // Render Experiment View if active
    if (experimentMode === 'prompt-optimizer') {
        return <PromptOptimizer themeMode={themeMode} onBack={() => setExperimentMode(null)} />;
    }

    if (experimentMode === 'id-photo') {
        return <IDPhotoGenerator themeMode={themeMode} onBack={() => setExperimentMode(null)} />;
    }

    if (experimentMode === 'knowledge-card') {
        return <KnowledgeCardGenerator themeMode={themeMode} onBack={() => setExperimentMode(null)} />;
    }

    if (experimentMode === 'tts-studio') {
        return <TextToSpeechStudio themeMode={themeMode} onBack={() => setExperimentMode(null)} />;
    }

    // Render Main List View (Restored)
    return (
        <div 
            ref={scrollContainerRef}
            className={`w-full h-full relative overflow-y-auto custom-scrollbar flex flex-col ${isLight ? 'bg-white text-black' : 'bg-[#050505] text-white'}`}
        >
            
            {/* Dynamic Background Gradient */}
            <div className={`fixed inset-0 transition-all duration-1000 ease-in-out pointer-events-none bg-gradient-to-br ${activeProject.bgGradient}`} />

            {/* Sticky Header */}
            <div className={`sticky top-0 z-50 w-full backdrop-blur-md border-b transition-colors duration-300 ${isLight ? 'bg-white/80 border-gray-100' : 'bg-black/80 border-white/5'}`}>
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <FlaskConical className={isLight ? 'text-black' : 'text-white'} size={20} strokeWidth={2.5} />
                        <span className="font-logo font-bold tracking-widest uppercase text-sm">Future Lab</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-mono opacity-60">
                         <span className="hidden md:inline-block">System Status: Online</span>
                         <span className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                            v2.5.0
                         </span>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row relative">
                
                {/* --- Left Column: Scrollable Content --- */}
                <div className="w-full md:w-[45%] flex flex-col pb-32">
                    
                    {/* Hero Text */}
                    <div className="px-6 md:px-12 pt-20 pb-12 md:h-[60vh] flex flex-col justify-center">
                         <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-none">
                            AI <br />
                            EXPERIMENT <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">ZONE</span>
                         </h1>
                         <p className={`text-lg md:text-xl font-light leading-relaxed max-w-md ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>
                             探索人工智能的无限可能。这里汇集了最前沿的生成式 AI 实验项目，从提示词工程到多模态创作。
                         </p>
                    </div>

                    {/* Projects List */}
                    <div className="flex flex-col">
                        {LAB_PROJECTS.map((project, index) => (
                            <div 
                                key={project.id}
                                data-id={project.id}
                                ref={(el) => { if (el) observerRefs.current[index] = el; }}
                                className={`
                                    min-h-[50vh] flex flex-col justify-center px-6 md:px-12 border-l-2 transition-all duration-500 group
                                    ${activeId === project.id 
                                        ? (isLight ? 'border-black opacity-100' : 'border-white opacity-100') 
                                        : (isLight ? 'border-gray-200 opacity-60 blur-[1px] hover:opacity-100 hover:blur-0 scale-95 hover:scale-100' : 'border-white/10 opacity-60 blur-[1px] hover:opacity-100 hover:blur-0 scale-95 hover:scale-100')}
                                `}
                            >
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-2xl ${isLight ? 'bg-white text-black' : 'bg-[#1a1a1a] text-white'}`}>
                                    {project.icon}
                                </div>
                                <h2 className="text-3xl font-black mb-2">{project.title}</h2>
                                <h3 className={`text-sm font-mono uppercase tracking-widest mb-6 ${isLight ? 'text-gray-500' : 'text-gray-500'}`}>{project.subtitle}</h3>
                                <p className={`text-base leading-relaxed mb-8 ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>
                                    {project.description}
                                </p>
                                <div className="flex flex-wrap gap-2 mb-8">
                                    {project.tags.map(tag => (
                                        <span key={tag} className={`px-3 py-1 rounded-full text-xs font-bold border ${isLight ? 'border-gray-300 text-gray-600' : 'border-white/20 text-gray-400'}`}>
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                                <button 
                                    onClick={() => handleLaunch(project.id)}
                                    className={`
                                        w-fit px-8 py-3 rounded-full font-bold flex items-center gap-3 transition-all cursor-pointer relative z-10
                                        ${isLight ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}
                                    `}
                                >
                                    Launch Experiment
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* --- Right Column: Fixed Preview --- */}
                <div className="hidden md:flex w-[55%] h-screen sticky top-0 items-center justify-center p-12 pointer-events-none">
                    <div className={`
                        w-full aspect-[4/5] rounded-[40px] overflow-hidden relative shadow-2xl transition-all duration-700
                        ${isLight ? 'bg-white shadow-gray-200' : 'bg-[#0a0a0a] shadow-black border border-white/5'}
                    `}>
                        <img 
                            src={activeProject.coverUrl} 
                            alt={activeProject.title}
                            className="w-full h-full object-cover opacity-60 transition-opacity duration-700 hover:opacity-80"
                        />
                        
                        {/* Overlay Stats */}
                        <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black/90 to-transparent text-white">
                            <div className="grid grid-cols-3 gap-4">
                                {Object.entries(activeProject.stats).map(([key, value]) => (
                                    <div key={key} className="flex flex-col">
                                        <span className="text-[10px] uppercase font-bold opacity-50 mb-1">{key}</span>
                                        <span className="text-xl font-mono">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Top Right Decoration */}
                        <div className="absolute top-6 right-6 flex gap-2">
                             <div className="w-12 h-12 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center border border-white/10">
                                 <Activity size={20} className="text-white" />
                             </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};
