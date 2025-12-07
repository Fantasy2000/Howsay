
import React, { useState, useEffect, useRef, memo } from 'react';
import { Send, Swords, X, Copy, Zap, BookOpen, Plus, Trash2, CheckCircle2, Bot, Sparkles, MessageSquare, ClipboardCheck, Heart, Bookmark, ChevronDown, Check, ArrowRight, Paperclip, Maximize2, XCircle, Share2, ZoomIn } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

import { Sidebar } from './components/Sidebar';
import { WebFrame } from './components/WebFrame';
import { MessageBubble } from './components/MessageBubble';
import { SettingsModal } from './components/SettingsModal';
import { ToolStation } from './components/ToolStation';

import { AppSettings, ModelId, Message, ModelConfig, PromptTemplate, Tool } from './types';
import { AVAILABLE_MODELS, PROMPT_LIBRARY, BUILTIN_API_KEY } from './constants';
import { streamOpenAICompatible } from './services/llmService';
import { generateGeminiResponseStream } from './services/geminiService';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark', // Default to Dark
  apiKeys: {}, 
  primaryModel: 'deepseek', 
  secondaryModel: 'qwen', 
  internationalAllowed: false,
};

type ThemeMode = 'dark' | 'light' | 'cyber';
type PageMode = 'chat' | 'agents' | 'arena' | 'tools';

// --- Extracted Components ---

// Prompt Detail Modal
const PromptDetailModal = ({ 
    prompt, 
    isOpen, 
    onClose, 
    onUse, 
    onCopy,
    isFav,
    onToggleFav,
    themeMode 
}: { 
    prompt: PromptTemplate | null, 
    isOpen: boolean, 
    onClose: () => void, 
    onUse: (content: string) => void,
    onCopy: (content: string, id: string) => void,
    isFav: boolean,
    onToggleFav: (e: React.MouseEvent) => void,
    themeMode: ThemeMode
}) => {
    if (!isOpen || !prompt) return null;
    const isLight = themeMode === 'light';

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200" onClick={onClose}>
            <div 
                className={`w-full max-w-lg max-h-[80vh] flex flex-col rounded-[32px] shadow-2xl overflow-hidden relative transition-all scale-100 ${isLight ? 'bg-white' : 'bg-[#111] border border-white/10'}`} 
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`p-6 pb-4 flex items-start justify-between shrink-0 ${isLight ? 'bg-gray-50' : 'bg-[#1a1a1a]'}`}>
                    <div className="flex items-center gap-4">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm ${isLight ? 'bg-white text-black' : 'bg-[#222] text-white'}`}>
                            {prompt.icon}
                        </div>
                        <div>
                            <h3 className={`text-xl font-black leading-tight ${isLight ? 'text-black' : 'text-white'}`}>{prompt.title}</h3>
                            <p className={`text-xs mt-1 font-medium ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>{prompt.scenario}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className={`p-2 rounded-full transition-colors ${isLight ? 'hover:bg-gray-200 text-gray-500' : 'hover:bg-white/10 text-gray-400'}`}>
                        <XCircle size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                    <div className={`p-4 rounded-xl text-sm leading-relaxed font-mono whitespace-pre-wrap ${isLight ? 'bg-gray-50 text-gray-700' : 'bg-[#050505] text-gray-300 border border-white/5'}`}>
                        {prompt.content}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className={`p-4 flex gap-3 shrink-0 border-t ${isLight ? 'border-gray-100 bg-white' : 'border-white/5 bg-[#111]'}`}>
                     <button 
                        onClick={onToggleFav}
                        className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${isFav ? 'border-yellow-500 text-yellow-500 bg-yellow-500/10' : (isLight ? 'border-gray-200 text-gray-400' : 'border-white/10 text-gray-500')}`}
                     >
                         <Bookmark size={20} className={isFav ? "fill-current" : ""} />
                     </button>
                     <button 
                        onClick={() => { onCopy(prompt.content, prompt.id); }}
                        className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${isLight ? 'border-gray-200 hover:bg-gray-50 text-black' : 'border-white/10 hover:bg-white/5 text-white'}`}
                     >
                         <Copy size={16} /> 复制
                     </button>
                     <button 
                        onClick={() => { onUse(prompt.content); onClose(); }}
                        className={`
                            flex-[2] py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95
                            bg-blue-600 hover:bg-blue-500 text-white
                        `}
                     >
                         <Zap size={18} fill="currentColor" /> 立即使用
                     </button>
                </div>
            </div>
        </div>
    );
};

// Custom Model Selector - Added Color Accent
const CustomModelSelector = memo(({ selected, onChange, visibleModels, themeMode }: { selected: ModelId, onChange: (id: string) => void, visibleModels: ModelConfig[], themeMode: ThemeMode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const isLight = themeMode === 'light';
    
    const selectedModel = visibleModels.find(m => m.id === selected) || visibleModels[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (id: string) => {
        onChange(id);
        setIsOpen(false);
    };

    return (
        <div className="relative group pointer-events-auto h-8 md:h-10 min-w-[130px] md:min-w-[140px]" ref={containerRef}>
            {/* Trigger Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-full h-full px-3 md:px-4 rounded-full flex items-center justify-between gap-2 md:gap-3 transition-all duration-300 border backdrop-blur-md
                    ${isLight 
                        ? 'bg-white/90 border-indigo-100 text-indigo-950 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/10' 
                        : 'bg-black/50 border-white/10 text-white hover:border-blue-500/50 hover:bg-white/5'}
                `}
            >
                <div className="flex items-center gap-2 truncate">
                    <span className="text-base md:text-lg opacity-90">{selectedModel?.icon}</span>
                    <span className="text-xs md:text-sm font-bold truncate max-w-[90px] md:max-w-[100px] tracking-wide">{selectedModel?.name}</span>
                </div>
                <ChevronDown size={14} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''} opacity-50`} />
            </button>
            
            {/* Dropdown Menu */}
            {isOpen && (
                <div className={`
                    absolute top-full left-0 mt-2 w-72 max-h-[400px] overflow-y-auto custom-scrollbar rounded-2xl p-2 shadow-2xl border z-[100] animate-in fade-in zoom-in-95 duration-200
                    ${isLight ? 'bg-white border-indigo-50 shadow-indigo-200/50' : 'bg-[#0a0a0a] border-white/10 shadow-black/80'}
                `}>
                    <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest opacity-40">Select Model</div>
                    <div className="space-y-1">
                        {visibleModels.map(m => {
                            const isSelected = m.id === selected;
                            return (
                                <button
                                    key={m.id}
                                    onClick={() => handleSelect(m.id)}
                                    className={`
                                        w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all group
                                        ${isSelected 
                                            ? (isLight ? 'bg-indigo-600 text-white' : 'bg-blue-600 text-white') 
                                            : (isLight ? 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-600' : 'text-gray-400 hover:bg-white/10 hover:text-white')}
                                    `}
                                >
                                    <span className={`text-xl group-hover:scale-110 transition-transform ${isSelected ? '' : 'filter grayscale group-hover:grayscale-0'}`}>{m.icon}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-bold truncate flex items-center gap-2">
                                            {m.name}
                                            {m.region === 'international' && (
                                                <span className={`text-[9px] px-1.5 py-0.5 rounded border ${isSelected ? 'border-white/30' : (isLight ? 'border-indigo-200 text-indigo-400' : 'border-white/20')} opacity-80`}>INTL</span>
                                            )}
                                        </div>
                                    </div>
                                    {isSelected && <Check size={16} />}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    );
});

// Floating Overlay - Added Color
const FloatingPromptOverlay = ({ prompts, themeMode }: { prompts: PromptTemplate[], themeMode: ThemeMode }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [copiedId, setCopiedId] = useState<string|null>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const isLight = themeMode === 'light';

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleSelect = (content: string, id: string) => {
        navigator.clipboard.writeText(content).then(() => {
            setCopiedId(id);
            setTimeout(() => {
                setCopiedId(null);
                setIsOpen(false);
            }, 1500);
        });
    };

    return (
        <div className="absolute bottom-24 md:bottom-10 left-1/2 -translate-x-1/2 z-[50] flex flex-col items-center gap-4" ref={menuRef}>
             {copiedId && (
                 <div className={`px-4 py-2 rounded-full text-xs font-bold animate-in fade-in slide-in-from-bottom-4 mb-2 flex items-center gap-2 shadow-lg ${isLight ? 'bg-indigo-600 text-white' : 'bg-blue-600 text-white'}`}>
                     <CheckCircle2 size={14} /> 已复制
                 </div>
             )}

             {isOpen && (
                 <div className={`
                    w-80 max-h-96 overflow-y-auto custom-scrollbar rounded-3xl p-2 shadow-2xl border mb-2 origin-bottom
                    animate-in slide-in-from-bottom-8 fade-in duration-200 backdrop-blur-xl
                    ${isLight ? 'bg-white/95 border-indigo-100 text-black shadow-indigo-200/50' : 'bg-[#111]/95 border-blue-900/30 text-white shadow-black/80'}
                 `}>
                     <div className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                           <Sparkles size={12} className={isLight ? "text-indigo-500" : "text-blue-400"} /> 快捷指令库
                     </div>
                     <div className="space-y-1">
                        {prompts.map(p => (
                            <button
                                key={p.id}
                                onClick={() => handleSelect(p.content, p.id)}
                                className={`
                                    w-full text-left flex items-start gap-3 p-3 rounded-2xl transition-all duration-200 border border-transparent
                                    ${isLight 
                                        ? 'hover:bg-indigo-50 hover:text-indigo-700' 
                                        : 'hover:bg-white/10 hover:text-blue-100'}
                                `}
                            >
                                <span className="text-xl leading-none mt-0.5">{p.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <div className="font-bold text-xs mb-1 truncate">{p.title}</div>
                                    <div className="text-[10px] opacity-60 truncate leading-tight">{p.scenario}</div>
                                </div>
                            </button>
                        ))}
                     </div>
                 </div>
             )}

             <button
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    group relative flex items-center gap-2 px-6 py-2.5 rounded-full shadow-xl font-bold transition-all duration-300 hover:-translate-y-1
                    ${isLight 
                        ? 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50' 
                        : 'bg-[#1a1a1a] text-blue-400 border border-white/10 hover:border-blue-500/50 hover:text-blue-300'}
                `}
             >
                <Sparkles size={16} className={`transition-colors ${isOpen ? 'animate-spin' : ''}`} />
                <span className="text-xs tracking-wide">指令库</span>
             </button>
        </div>
    );
};

// InputBar - Compact & Colorful
const InputBar = memo(({ 
    compact = false, 
    themeMode, 
    promptInput, 
    setPromptInput, 
    isStreaming, 
    handleSend,
    prompts
}: { 
    compact?: boolean,
    themeMode: ThemeMode,
    promptInput: string,
    setPromptInput: (val: string) => void,
    isStreaming: boolean,
    handleSend: () => void,
    prompts: PromptTemplate[]
}) => {
    const [showAgentMenu, setShowAgentMenu] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isLight = themeMode === 'light';

    const handleMouseEnter = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setShowAgentMenu(true);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            setShowAgentMenu(false);
        }, 300); 
    };

    const handleSelectPrompt = (content: string) => {
        setPromptInput(content);
        setShowAgentMenu(false);
    };

    return (
        <div className={`w-full ${compact ? 'px-2' : 'max-w-4xl px-4'} pointer-events-auto relative z-50`}>
            <div className={`
                backdrop-blur-xl p-1.5 md:p-2 rounded-[28px] md:rounded-[32px] flex flex-col relative transition-all duration-300 group border
                ${isLight 
                    ? 'bg-white/90 border-indigo-50 shadow-lg shadow-indigo-200/30 hover:border-indigo-200' 
                    : 'bg-[#111]/90 border-white/10 shadow-lg shadow-black/50 hover:border-white/20'}
            `}>
                <div className="flex items-end gap-2">
                
                <div 
                    className="relative"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                >
                    {/* Agent Menu */}
                    <div className={`
                        absolute bottom-full left-0 mb-4 w-72 max-h-80 overflow-y-auto custom-scrollbar rounded-2xl p-2 shadow-2xl border transition-all duration-300 origin-bottom-left z-[60] backdrop-blur-xl
                        ${isLight ? 'bg-white/95 border-indigo-100 text-black' : 'bg-[#0a0a0a]/95 border-white/10 text-white'}
                        ${showAgentMenu ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-4 scale-95 pointer-events-none'}
                    `}>
                        <div className="px-3 py-3 text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-2">
                           <Bot size={12} /> 快捷指令
                        </div>
                        
                        <div className="space-y-1">
                            {prompts.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => handleSelectPrompt(p.content)}
                                    className={`
                                        w-full text-left flex items-start gap-3 p-3 rounded-xl transition-all duration-200 border border-transparent
                                        ${isLight 
                                            ? 'hover:bg-indigo-50 hover:text-indigo-700' 
                                            : 'hover:bg-white/10 hover:text-blue-300'}
                                    `}
                                >
                                    <span className="text-lg leading-none mt-0.5">{p.icon}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-xs mb-0.5 truncate">{p.title}</div>
                                        <div className="text-[10px] opacity-60 truncate leading-tight">{p.scenario}</div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <button 
                        className={`
                            w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300
                            ${isLight 
                                ? 'text-indigo-500 bg-indigo-50 hover:bg-indigo-600 hover:text-white' 
                                : 'text-blue-400 bg-blue-900/20 hover:bg-blue-600 hover:text-white'}
                        `}
                    >
                        {/* Changed from Plus to Sparkles based on user request "not plus" for prompt menu */}
                        <Sparkles size={18} strokeWidth={2} />
                    </button>
                </div>

                <textarea 
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend();
                        }
                    }}
                    placeholder="输入问题..."
                    className={`flex-1 bg-transparent text-sm md:text-base px-2 py-2 md:py-2.5 focus:outline-none resize-none max-h-24 min-h-[36px] md:min-h-[40px] leading-relaxed
                        ${isLight ? 'text-black placeholder-gray-400' : 'text-white placeholder-gray-500'}
                    `}
                    rows={1}
                />

                <button 
                    onClick={handleSend}
                    disabled={!promptInput.trim() || isStreaming}
                    className={`
                        w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300
                        ${promptInput.trim()
                            ? (isLight ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-200' : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/50') 
                            : (isLight ? 'bg-gray-100 text-gray-300' : 'bg-white/5 text-gray-600')}
                    `}
                >
                    {isStreaming ? <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${isLight ? 'border-white' : 'border-white'}`}/> : <ArrowRight size={20} strokeWidth={2.5} />}
                </button>
                </div>
            </div>
        </div>
    );
});

// Viewport
const ModelViewport = memo(({ 
    model, 
    messages, 
    showInput,
    hasPaddingBottom = true,
    themeMode,
    inputProps 
}: { 
    model: ModelConfig, 
    messages: Message[], 
    showInput: boolean,
    hasPaddingBottom?: boolean,
    themeMode: ThemeMode,
    inputProps?: any
}) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const isLight = themeMode === 'light';

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (model.type === 'web-only') {
        return (
            <div className="w-full h-full relative bg-black">
                <WebFrame model={model} />
            </div>
        );
    }

    return (
    <div className="w-full h-full relative flex flex-col bg-transparent">
        <div className={`flex-1 overflow-y-auto no-scrollbar flex flex-col items-center pt-24 md:pt-32 ${hasPaddingBottom ? 'pb-44 md:pb-48' : 'pb-24 md:pb-20'}`}>
            {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[60vh] opacity-100 px-4 text-center animate-in fade-in duration-1000 select-none pointer-events-none">
                    <div className={`
                        w-20 h-20 md:w-24 md:h-24 rounded-[2rem] mb-8 flex items-center justify-center text-4xl md:text-5xl border transition-all duration-500
                        ${isLight ? 'bg-white border-indigo-50 text-indigo-500 shadow-xl shadow-indigo-100' : 'bg-[#111] border-white/5 text-gray-400 shadow-2xl'}
                    `}>
                        {model.icon}
                    </div>
                    <h2 className={`text-3xl md:text-4xl font-black mb-4 font-logo tracking-tight ${isLight ? 'text-black' : 'text-white'}`}>
                        {model.name}
                    </h2>
                    <p className={`text-sm max-w-xs leading-relaxed ${isLight ? 'text-gray-500' : 'text-gray-500'}`}>{model.description}</p>
                </div>
            ) : (
                <div className="w-full max-w-4xl px-3 md:px-8">
                    {messages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} />
                    ))}
                    <div ref={scrollRef} />
                </div>
            )}
        </div>
        
        {showInput && inputProps && (
            <div className="absolute bottom-24 md:bottom-10 left-0 right-0 z-[100] flex justify-center px-2 md:px-4 pointer-events-none">
                <InputBar compact={true} {...inputProps} />
            </div>
        )}
    </div>
    );
}, (prev, next) => {
    if (prev.model.id !== next.model.id) return false;
    if (prev.themeMode !== next.themeMode) return false;
    if (prev.showInput !== next.showInput) return false;
    if (next.model.type === 'web-only') return true;

    if (prev.messages.length !== next.messages.length) return false;
    if (prev.messages.length > 0 && next.messages.length > 0) {
        if (prev.messages[prev.messages.length-1].content !== next.messages[next.messages.length-1].content) return false;
    }

    if (next.showInput) {
        if (prev.inputProps?.promptInput !== next.inputProps?.promptInput) return false;
        if (prev.inputProps?.isStreaming !== next.inputProps?.isStreaming) return false;
    }

    return true; 
});


function App() {
  const [activePage, setActivePage] = useState<PageMode>('tools');
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark'); 
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showFavoritePromptsOnly, setShowFavoritePromptsOnly] = useState(false); 
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('howsay_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [customPrompts, setCustomPrompts] = useState<PromptTemplate[]>(() => {
      const saved = localStorage.getItem('howsay_custom_prompts');
      return saved ? JSON.parse(saved) : [];
  });
  
  const [favoritePromptIds, setFavoritePromptIds] = useState<string[]>(() => {
      const saved = localStorage.getItem('howsay_fav_prompts');
      return saved ? JSON.parse(saved) : [];
  });

  const [showAddPrompt, setShowAddPrompt] = useState(false);
  const [newPrompt, setNewPrompt] = useState({ title: '', icon: '📝', content: '' });

  const [primaryMessages, setPrimaryMessages] = useState<Message[]>([]);
  const [secondaryMessages, setSecondaryMessages] = useState<Message[]>([]);
  
  const [isStreaming, setIsStreaming] = useState(false);
  const [promptInput, setPromptInput] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // New State for Prompt Detail View
  const [viewPrompt, setViewPrompt] = useState<PromptTemplate | null>(null);
  
  const visibleModels = AVAILABLE_MODELS.filter(m => 
      m.region === 'domestic' || (m.region === 'international' && settings.internationalAllowed)
  );

  const currentPrimaryModel = visibleModels.find(m => m.id === settings.primaryModel) || visibleModels[0];
  const currentSecondaryModel = visibleModels.find(m => m.id === settings.secondaryModel) || visibleModels[1];
  
  let displayedPrompts = [...customPrompts, ...PROMPT_LIBRARY];
  if (showFavoritePromptsOnly) {
      displayedPrompts = displayedPrompts.filter(p => favoritePromptIds.includes(p.id));
  }
  const allPrompts = [...customPrompts, ...PROMPT_LIBRARY]; 

  const isArena = activePage === 'arena';
  const isLight = themeMode === 'light';

  useEffect(() => {
    localStorage.setItem('howsay_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('howsay_custom_prompts', JSON.stringify(customPrompts));
  }, [customPrompts]);

  useEffect(() => {
      localStorage.setItem('howsay_fav_prompts', JSON.stringify(favoritePromptIds));
  }, [favoritePromptIds]);

  useEffect(() => {
      document.body.className = `theme-${themeMode}`;
  }, [themeMode]);

  const toggleArena = () => {
      if (isArena) {
          setActivePage('chat');
      } else {
          setActivePage('arena');
      }
  };

  const cycleTheme = () => {
      setThemeMode(prev => {
          if (prev === 'dark') return 'light';
          return 'dark'; 
      });
  };

  const togglePromptFavorite = (id: string, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setFavoritePromptIds(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const handleAddPrompt = () => {
      if(!newPrompt.title || !newPrompt.content) return;
      const prompt: PromptTemplate = {
          id: uuidv4(),
          title: newPrompt.title,
          icon: newPrompt.icon || '📝',
          content: newPrompt.content,
          scenario: '自定义',
          isCustom: true
      };
      setCustomPrompts(prev => [...prev, prompt]);
      setNewPrompt({ title: '', icon: '📝', content: '' });
      setShowAddPrompt(false);
  };

  const handleDeletePrompt = (id: string) => {
      setCustomPrompts(prev => prev.filter(p => p.id !== id));
  };

  const triggerModelStream = async (
      model: ModelConfig, 
      userText: string,
      setMsgState: React.Dispatch<React.SetStateAction<Message[]>>
  ) => {
      if (model.type !== 'api-supported') return;

      const botMsgId = uuidv4();
      setMsgState(prev => [...prev, {
          id: botMsgId,
          role: 'model',
          content: '',
          timestamp: Date.now(),
          modelName: model.name
      }]);

      let finalPrompt = userText;
      
      if (model.provider === 'google') {
          const geminiKey = settings.apiKeys.gemini || process.env.API_KEY || '';
          
          await generateGeminiResponseStream(
              model.id,
              finalPrompt,
              geminiKey,
              {
                  onChunk: (text) => {
                      setMsgState(prev => prev.map(m => 
                          m.id === botMsgId ? { ...m, content: m.content + text } : m
                      ));
                  },
                  onError: (err) => {
                      setMsgState(prev => prev.map(m => 
                          m.id === botMsgId ? { ...m, content: `Error: ${err} (Check API Key in Settings)`, isError: true } : m
                      ));
                  },
                  onComplete: () => { }
              }
          );
          return;
      }

      const endpoint = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
      let apiModelId = 'qwen-max'; 
      if (model.id === 'deepseek') apiModelId = 'deepseek-v3';
      if (model.id === 'qwen') apiModelId = 'qwen-max'; 

      await streamOpenAICompatible(
          endpoint,
          apiModelId,
          finalPrompt,
          BUILTIN_API_KEY,
          {
              onChunk: (text) => {
                  setMsgState(prev => prev.map(m => 
                      m.id === botMsgId ? { ...m, content: m.content + text } : m
                      ));
              },
              onError: (err) => {
                  setMsgState(prev => prev.map(m => 
                      m.id === botMsgId ? { ...m, content: `Error: ${err}`, isError: true } : m
                  ));
              },
              onComplete: () => { }
          }
      );
  };

  const handleSend = async () => {
    if (!promptInput.trim() || isStreaming) return;
    
    const userText = promptInput.trim();
    
    setPromptInput('');
    setIsStreaming(true);

    const promises = [];

    try {
        if (currentPrimaryModel.type === 'api-supported') {
            setPrimaryMessages(prev => [...prev, { id: uuidv4(), role: 'user', content: userText, timestamp: Date.now() }]);
            promises.push(triggerModelStream(currentPrimaryModel, userText, setPrimaryMessages));
        }

        if (isArena && currentSecondaryModel.type === 'api-supported') {
            setSecondaryMessages(prev => [...prev, { id: uuidv4(), role: 'user', content: userText, timestamp: Date.now() }]);
            promises.push(triggerModelStream(currentSecondaryModel, userText, setSecondaryMessages));
        }

        await Promise.all(promises);
    } catch (e) {
        console.error("Stream error", e);
    } finally {
        setIsStreaming(false);
    }
  };

  const handleCopyPrompt = (text: string, id: string) => {
      navigator.clipboard.writeText(text);
      setCopyFeedback(id);
      setTimeout(() => setCopyFeedback(null), 2000);
  };

  const handleUsePrompt = (text: string) => {
      setPromptInput(text);
      setActivePage('chat');
  };

  const isLeftApi = currentPrimaryModel.type === 'api-supported';
  const isRightApi = currentSecondaryModel.type === 'api-supported';

  const renderGlobalInput = () => {
      if (activePage === 'agents' || activePage === 'tools') return false;
      if (!isArena && isLeftApi) return true; 
      if (isArena && isLeftApi && isRightApi) return true; 
      return false;
  }

  const renderLeftLocalInput = isArena && isLeftApi && !isRightApi;
  const renderRightLocalInput = isArena && !isLeftApi && isRightApi;

  const inputProps = {
      themeMode,
      promptInput,
      setPromptInput,
      isStreaming,
      handleSend,
      prompts: allPrompts
  };

  // Pre-defined vibrant colors for prompt cards
  const cardColors = [
      'from-blue-500/10 to-indigo-500/10 border-blue-500/20 hover:border-blue-400',
      'from-purple-500/10 to-pink-500/10 border-purple-500/20 hover:border-purple-400',
      'from-emerald-500/10 to-teal-500/10 border-emerald-500/20 hover:border-emerald-400',
      'from-orange-500/10 to-amber-500/10 border-orange-500/20 hover:border-orange-400',
      'from-cyan-500/10 to-sky-500/10 border-cyan-500/20 hover:border-cyan-400',
      'from-rose-500/10 to-red-500/10 border-rose-500/20 hover:border-rose-400',
  ];

  return (
    <div className={`flex h-screen w-screen overflow-hidden relative transition-colors duration-500 bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans`}>
      
      {/* Sidebar - Fixed Position */}
      <div className={`fixed bottom-0 left-0 w-full md:w-[80px] md:top-0 md:h-full z-[70]`}>
         <Sidebar 
            activePage={activePage} 
            onNavigate={(p) => {
                if (p === 'arena') {
                    if (!isArena) toggleArena();
                } else {
                    setActivePage(p);
                    if (isArena && p === 'chat') toggleArena(); 
                }
            }} 
            onToggleTheme={cycleTheme}
            onOpenSettings={() => setIsSettingsOpen(true)}
            themeMode={themeMode}
         />
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={setSettings}
      />
      
      {/* Prompt Details Modal */}
      <PromptDetailModal 
          prompt={viewPrompt}
          isOpen={!!viewPrompt}
          onClose={() => setViewPrompt(null)}
          onUse={handleUsePrompt}
          onCopy={handleCopyPrompt}
          isFav={viewPrompt ? favoritePromptIds.includes(viewPrompt.id) : false}
          onToggleFav={(e) => viewPrompt && togglePromptFavorite(viewPrompt.id, e)}
          themeMode={themeMode}
      />

      <main className="flex-1 h-full relative z-0 flex flex-col pl-0 md:pl-[80px]">
         
         {/* --- Top Bar (Liquid) --- */}
         {activePage !== 'agents' && activePage !== 'tools' && (
             <div className="absolute top-4 md:top-6 w-full z-40 flex justify-center pointer-events-none px-4 md:px-0">
                 <div className={`
                    pointer-events-auto flex items-center relative
                    backdrop-blur-xl border
                    rounded-full p-1.5 transition-all duration-300
                    ${isLight 
                        ? 'bg-white/90 border-indigo-50 shadow-sm shadow-indigo-100/50' 
                        : 'bg-black/80 border-white/10 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]'}
                    ${isArena ? 'gap-0 pr-3' : 'gap-0 pr-2'}
                 `}>
                     <div className="px-1">
                        <CustomModelSelector 
                            selected={currentPrimaryModel.id} 
                            onChange={(id) => setSettings(s => ({...s, primaryModel: id}))}
                            visibleModels={visibleModels}
                            themeMode={themeMode}
                        />
                     </div>

                     {/* VS Trigger */}
                     <div className="relative flex items-center justify-center px-2">
                        <button 
                            onClick={toggleArena}
                            className={`
                                h-8 w-8 rounded-full flex items-center justify-center text-[10px] font-bold tracking-widest transition-all duration-300
                                ${isArena 
                                    ? (isLight ? 'bg-black text-white shadow-lg' : 'bg-white text-black shadow-lg shadow-white/20')
                                    : (isLight ? 'text-indigo-300 hover:bg-indigo-50 hover:text-indigo-600' : 'text-gray-600 hover:text-white hover:bg-white/10')}
                            `}
                        >
                             {isArena ? <X size={14} strokeWidth={3} /> : <Swords size={16} />}
                        </button>
                     </div>

                     {/* Secondary Selector */}
                     <div className={`
                         overflow-hidden transition-all duration-300 flex items-center
                         ${isArena ? 'w-[160px] opacity-100 pl-1' : 'w-0 opacity-0 pl-0'}
                     `}>
                         <div className={`h-6 w-px mx-1 ${isLight ? 'bg-indigo-100' : 'bg-white/10'}`}></div>
                         <CustomModelSelector 
                             selected={currentSecondaryModel.id} 
                             onChange={(id) => setSettings(s => ({...s, secondaryModel: id}))}
                             visibleModels={visibleModels}
                             themeMode={themeMode}
                         />
                     </div>
                 </div>
             </div>
         )}

         {/* Prompt Library View - Compact Grid Redesign */}
         {activePage === 'agents' ? (
             <div className={`h-full overflow-y-auto p-4 md:p-12 pt-12 md:pt-12 pb-40 no-scrollbar ${isLight ? 'bg-white' : 'bg-black'}`}>
                <div className="max-w-7xl mx-auto">
                     <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 md:mb-12 gap-6">
                         <div className="flex items-center gap-5">
                            <div className={`p-4 rounded-3xl border bg-gradient-to-br ${isLight ? 'from-blue-500 to-indigo-600 text-white border-transparent shadow-lg shadow-blue-200' : 'from-blue-600 to-indigo-800 text-white border-white/5 shadow-2xl shadow-blue-900/20'}`}>
                                <BookOpen size={32} strokeWidth={1.5} />
                            </div>
                            <div>
                                <h1 className={`text-3xl md:text-4xl font-black font-logo tracking-tight ${isLight ? 'text-black' : 'text-white'}`}>提示词库</h1>
                                <p className={`text-sm mt-2 font-medium ${isLight ? 'text-gray-500' : 'text-gray-500'}`}>Unlock the full potential of AI</p>
                            </div>
                         </div>
                         
                         <div className="flex items-center gap-3 w-full md:w-auto">
                            <button
                                onClick={() => setShowFavoritePromptsOnly(!showFavoritePromptsOnly)}
                                title={showFavoritePromptsOnly ? "显示全部" : "只看收藏"}
                                className={`
                                    w-12 h-12 flex items-center justify-center rounded-2xl font-bold transition-all border
                                    ${showFavoritePromptsOnly 
                                        ? (isLight ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-blue-600 text-white border-blue-600') 
                                        : (isLight ? 'bg-white text-gray-400 border-gray-200 hover:text-black hover:border-gray-300' : 'bg-transparent text-gray-500 border-transparent hover:bg-white/5 hover:text-white')}
                                `}
                            >
                                <Bookmark size={20} className={showFavoritePromptsOnly ? "fill-current" : ""} />
                            </button>

                            <button 
                                onClick={() => setShowAddPrompt(true)}
                                className={`px-6 py-3 rounded-2xl font-bold transition-all hover:scale-105 w-full md:w-auto border shadow-lg ${isLight ? 'bg-white text-black border-gray-200 hover:border-indigo-200' : 'bg-[#111] text-white border-white/10 hover:border-blue-500/30'}`}
                            >
                                <div className="relative flex items-center justify-center gap-2">
                                    <Plus size={16} strokeWidth={3} /> 新增
                                </div>
                            </button>
                         </div>
                     </div>

                     {/* Add Prompt Modal */}
                     {showAddPrompt && (
                         <div className={`mb-12 p-8 rounded-[32px] border backdrop-blur-xl animate-in fade-in slide-in-from-top-8 ${isLight ? 'bg-white border-gray-100 shadow-xl' : 'bg-[#111] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]'}`}>
                             <h3 className={`text-xl font-bold mb-6 flex items-center gap-2 ${isLight ? 'text-black' : 'text-white'}`}>
                                 <Sparkles size={20} className="text-blue-500" />
                                 创建新提示词
                             </h3>
                             <div className="space-y-4">
                                 <div className="flex gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase opacity-50">图标</label>
                                        <input 
                                            value={newPrompt.icon}
                                            onChange={e => setNewPrompt({...newPrompt, icon: e.target.value})}
                                            placeholder="Emoji"
                                            className={`w-24 border rounded-xl p-4 text-center text-xl focus:outline-none transition-colors ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#050505] border-white/10 text-white focus:border-white/30'}`}
                                        />
                                    </div>
                                    <div className="space-y-2 flex-1">
                                        <label className="text-xs font-bold uppercase opacity-50">标题</label>
                                        <input 
                                            value={newPrompt.title}
                                            onChange={e => setNewPrompt({...newPrompt, title: e.target.value})}
                                            placeholder="给提示词起个名字..."
                                            className={`w-full border rounded-xl p-4 focus:outline-none transition-colors ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#050505] border-white/10 text-white focus:border-white/30'}`}
                                        />
                                    </div>
                                 </div>
                                 <div className="space-y-2">
                                     <label className="text-xs font-bold uppercase opacity-50">内容</label>
                                     <textarea 
                                         value={newPrompt.content}
                                         onChange={e => setNewPrompt({...newPrompt, content: e.target.value})}
                                         placeholder="输入详细的 System Prompt..."
                                         className={`w-full h-40 border rounded-xl p-4 focus:outline-none resize-none font-mono text-sm leading-relaxed ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#050505] border-white/10 text-white focus:border-white/30'}`}
                                     />
                                 </div>
                                 <div className="flex justify-end gap-3 pt-4">
                                     <button onClick={() => setShowAddPrompt(false)} className="px-6 py-3 rounded-xl text-gray-500 hover:bg-white/10 transition-colors font-bold text-sm">取消</button>
                                     <button onClick={handleAddPrompt} className={`px-8 py-3 rounded-xl font-bold transition-all text-sm shadow-lg ${isLight ? 'bg-black text-white' : 'bg-white text-black'}`}>保存</button>
                                 </div>
                             </div>
                         </div>
                     )}

                     {/* Separated Mobile/Desktop Grid Logic */}
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
                        {displayedPrompts.map((prompt, idx) => {
                            const isFav = favoritePromptIds.includes(prompt.id);
                            const colorClass = cardColors[idx % cardColors.length];
                            
                            return (
                                <div 
                                    key={prompt.id} 
                                    onClick={() => setViewPrompt(prompt)}
                                    className={`
                                        relative rounded-[20px] border transition-all duration-300 group hover:-translate-y-1 bg-gradient-to-br cursor-pointer
                                        ${isLight 
                                            ? `bg-white ${colorClass} hover:shadow-lg` 
                                            : `bg-[#0a0a0a] ${colorClass} hover:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)]`}
                                        
                                        /* Layout Split */
                                        /* Mobile: Compact P-3 */
                                        p-3 flex flex-col justify-between h-full
                                        
                                        /* Desktop: Expanded P-6 */
                                        md:p-6 md:min-h-[220px]
                                    `}
                                >
                                     {/* --- Desktop Content (Visible md+) --- */}
                                     <div className="hidden md:flex flex-col h-full">
                                          <div className="flex items-center justify-between mb-4">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border ${isLight ? 'bg-white/60 border-white/50' : 'bg-white/5 border-white/5'}`}>
                                                    {prompt.icon}
                                                </div>
                                                <button onClick={(e) => { e.stopPropagation(); togglePromptFavorite(prompt.id, e); }}>
                                                    <Bookmark size={18} className={isFav ? "fill-current text-yellow-500" : "text-transparent group-hover:text-gray-300"} />
                                                </button>
                                          </div>
                                          
                                          <h3 className={`text-lg font-bold mb-2 ${isLight?'text-black':'text-white'}`}>{prompt.title}</h3>
                                          <div className={`text-sm mb-4 line-clamp-3 leading-relaxed ${isLight?'text-gray-600':'text-gray-400'}`}>
                                              {prompt.content}
                                          </div>

                                          <div className="mt-auto flex items-center gap-3">
                                               <button 
                                                    onClick={(e) => { e.stopPropagation(); handleUsePrompt(prompt.content); }}
                                                    className={`flex-1 py-2 rounded-xl font-bold text-sm transition-colors ${isLight ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}
                                               >
                                                   立即使用
                                               </button>
                                               <button
                                                    onClick={(e) => { e.stopPropagation(); handleCopyPrompt(prompt.content, prompt.id); }}
                                                    className={`w-10 h-10 rounded-xl flex items-center justify-center border ${isLight ? 'border-gray-200 text-gray-500 hover:border-black hover:text-black' : 'border-white/10 text-gray-500 hover:border-white hover:text-white'}`}
                                               >
                                                   {copyFeedback === prompt.id ? <Check size={16} /> : <Copy size={16} />}
                                               </button>
                                          </div>
                                     </div>

                                     {/* --- Mobile Content (Visible < md) --- */}
                                     <div className="md:hidden flex flex-col h-full justify-between">
                                        <div className="flex items-start gap-3 mb-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border transition-colors ${isLight ? 'bg-white/60 border-white/50' : 'bg-white/5 border-white/5'}`}>
                                                {prompt.icon}
                                            </div>
                                            <div className="flex-1 min-w-0 pt-0.5">
                                                <h3 className={`text-sm font-bold truncate leading-tight mb-1 ${isLight ? 'text-black' : 'text-white'}`}>
                                                    {prompt.title}
                                                </h3>
                                                <p className={`text-[10px] truncate opacity-60 font-medium ${isLight ? 'text-black' : 'text-white'}`}>
                                                    {prompt.scenario}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); togglePromptFavorite(prompt.id, e); }}
                                            className={`absolute top-2 right-2 p-1.5 rounded-full transition-all ${isFav ? 'text-yellow-500' : 'text-transparent group-hover:text-gray-400 hover:text-yellow-500'}`}
                                        >
                                            <Bookmark size={14} className={isFav ? "fill-current" : ""} />
                                        </button>

                                        <div className="flex items-center gap-2 mt-auto">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleCopyPrompt(prompt.content, prompt.id); }}
                                                className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm ${isLight ? 'bg-white text-indigo-600 border border-indigo-100' : 'bg-white/10 text-white border border-white/10'}`}
                                            >
                                                 {copyFeedback === prompt.id ? <Check size={12} /> : <Copy size={12} />} 复制
                                            </button>
                                            <button 
                                                 onClick={(e) => { e.stopPropagation(); setViewPrompt(prompt); }}
                                                 className={`w-12 py-2 flex items-center justify-center rounded-lg transition-all border ${isLight ? 'bg-transparent border-gray-200 text-gray-400' : 'bg-transparent border-white/10 text-gray-500'}`}
                                            >
                                                <Maximize2 size={12} />
                                            </button>
                                        </div>
                                     </div>

                                    {prompt.isCustom && (
                                        <button 
                                            onClick={(e) => {e.stopPropagation(); handleDeletePrompt(prompt.id);}}
                                            className="absolute -top-1 -right-1 p-1.5 bg-red-500 rounded-full text-white shadow-md opacity-0 group-hover:opacity-100 transition-all z-20 scale-75 hover:scale-100"
                                        >
                                            <Trash2 size={10} />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                     </div>
                </div>
             </div>
         ) : activePage === 'tools' ? (
             <ToolStation themeMode={themeMode} />
         ) : (
            <div className="flex-1 relative w-full h-full flex flex-col md:flex-row">
               {/* Left Panel */}
               <div className={`relative h-full transition-all duration-500 ease-out ${isArena ? 'h-1/2 md:h-full md:w-1/2 border-b md:border-b-0 md:border-r border-gray-200 dark:border-white/10' : 'w-full'}`}>
                   <ModelViewport 
                      model={currentPrimaryModel} 
                      messages={primaryMessages} 
                      showInput={renderLeftLocalInput}
                      hasPaddingBottom={renderLeftLocalInput || renderGlobalInput()}
                      themeMode={themeMode}
                      inputProps={inputProps}
                    />
                    {currentPrimaryModel.type === 'web-only' && (
                        <FloatingPromptOverlay prompts={allPrompts} themeMode={themeMode} />
                    )}
               </div>

               {/* Right Panel (Arena) */}
               {isArena && (
                   <div className="relative h-1/2 md:h-full w-full md:w-1/2">
                      <ModelViewport 
                        model={currentSecondaryModel} 
                        messages={secondaryMessages} 
                        showInput={renderRightLocalInput}
                        hasPaddingBottom={renderRightLocalInput || renderGlobalInput()}
                        themeMode={themeMode}
                        inputProps={inputProps}
                      />
                      {currentSecondaryModel.type === 'web-only' && (
                          <FloatingPromptOverlay prompts={allPrompts} themeMode={themeMode} />
                      )}
                   </div>
               )}

               {/* Global Input */}
               {renderGlobalInput() && (
                  <div className="absolute bottom-24 md:bottom-10 left-0 right-0 z-[100] flex justify-center pointer-events-none px-2 md:px-4">
                      <InputBar {...inputProps} />
                  </div>
               )}
            </div>
         )}
      </main>
      
    </div>
  );
}

export default App;
