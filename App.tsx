
import React, { useState, useEffect, useRef, memo } from 'react';
import { Send, Swords, X, Copy, Zap, BookOpen, Plus, Trash2, CheckCircle2, Bot, Sparkles, MessageSquare, ClipboardCheck, Heart, Bookmark, ChevronDown, Check, ArrowRight, Paperclip, Maximize2, XCircle, Share2, ZoomIn, Grid } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

import { Sidebar } from './components/Sidebar';
import { WebFrame } from './components/WebFrame';
import { MessageBubble } from './components/MessageBubble';
import { ToolStation } from './components/ToolStation';
import { Laboratory } from './components/Laboratory';
import { Profile } from './components/Profile';
import { PromptLibraryModal } from './components/PromptLibraryModal';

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
type PageMode = 'chat' | 'tools' | 'lab' | 'me';

// --- Extracted Components ---

// Custom Model Selector - Center Aligned Dropdown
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
            
            {/* Dropdown Menu - Centered using left-1/2 -translate-x-1/2 */}
            {isOpen && (
                <div className={`
                    absolute top-full left-1/2 -translate-x-1/2 mt-2 w-72 max-h-[400px] overflow-y-auto custom-scrollbar rounded-2xl p-2 shadow-2xl border z-[100] animate-in fade-in zoom-in-95 duration-200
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

// Floating Overlay - Simplified to open modal directly
const FloatingPromptOverlay = ({ onOpenLibrary, themeMode }: { onOpenLibrary?: () => void, themeMode: ThemeMode }) => {
    const isLight = themeMode === 'light';

    if (!onOpenLibrary) return null;

    return (
        <div className="absolute bottom-24 md:bottom-10 left-1/2 -translate-x-1/2 z-[50] flex flex-col items-center gap-4">
             <button
                onClick={onOpenLibrary}
                className={`
                    group relative flex items-center gap-2 px-6 py-2.5 rounded-full shadow-xl font-bold transition-all duration-300 hover:-translate-y-1
                    ${isLight 
                        ? 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50' 
                        : 'bg-[#1a1a1a] text-blue-400 border border-white/10 hover:border-blue-500/50 hover:text-blue-300'}
                `}
             >
                <Sparkles size={16} className="transition-colors group-hover:rotate-12" />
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
    onOpenLibrary
}: { 
    compact?: boolean,
    themeMode: ThemeMode,
    promptInput: string,
    setPromptInput: (val: string) => void,
    isStreaming: boolean,
    handleSend: () => void,
    onOpenLibrary: () => void
}) => {
    const isLight = themeMode === 'light';

    return (
        <div className={`w-full ${compact ? 'px-2' : 'max-w-4xl px-4'} pointer-events-auto relative z-50`}>
            <div className={`
                backdrop-blur-xl p-1.5 md:p-2 rounded-[28px] md:rounded-[32px] flex flex-col relative transition-all duration-300 group border
                ${isLight 
                    ? 'bg-white/90 border-indigo-50 shadow-lg shadow-indigo-200/30 hover:border-indigo-200' 
                    : 'bg-[#111]/90 border-white/10 shadow-lg shadow-black/50 hover:border-white/20'}
            `}>
                <div className="flex items-end gap-2">
                
                <div className="relative">
                    <button 
                        onClick={onOpenLibrary}
                        className={`
                            w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300
                            ${isLight 
                                ? 'text-indigo-500 bg-indigo-50 hover:bg-indigo-600 hover:text-white' 
                                : 'text-blue-400 bg-blue-900/20 hover:bg-blue-600 hover:text-white'}
                        `}
                        title="打开提示词库"
                    >
                        <BookOpen size={18} strokeWidth={2} />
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
    inputProps,
    onSelectModel,
    availableModels
}: { 
    model: ModelConfig, 
    messages: Message[], 
    showInput: boolean,
    hasPaddingBottom?: boolean,
    themeMode: ThemeMode,
    inputProps?: any,
    onSelectModel?: (id: string) => void,
    availableModels?: ModelConfig[]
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
                <FloatingPromptOverlay onOpenLibrary={inputProps?.onOpenLibrary} themeMode={themeMode} />
            </div>
        );
    }

    return (
    <div className="w-full h-full relative flex flex-col bg-transparent">
        <div className={`flex-1 overflow-y-auto no-scrollbar flex flex-col items-center pt-24 md:pt-32 ${hasPaddingBottom ? 'pb-44 md:pb-48' : 'pb-24 md:pb-20'}`}>
            {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[60vh] opacity-100 px-4 text-center animate-in fade-in duration-1000 select-none pointer-events-auto">
                    <div className={`
                        w-20 h-20 md:w-24 md:h-24 rounded-[2rem] mb-6 flex items-center justify-center text-4xl md:text-5xl border transition-all duration-500
                        ${isLight ? 'bg-white border-indigo-50 text-indigo-500 shadow-xl shadow-indigo-100' : 'bg-[#111] border-white/5 text-gray-400 shadow-2xl'}
                    `}>
                        {model.icon}
                    </div>
                    <h2 className={`text-3xl md:text-4xl font-black mb-3 font-logo tracking-tight ${isLight ? 'text-black' : 'text-white'}`}>
                        {model.name}
                    </h2>
                    <p className={`text-sm max-w-xs leading-relaxed mb-8 ${isLight ? 'text-gray-500' : 'text-gray-500'}`}>{model.description}</p>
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
  const [activePage, setActivePage] = useState<PageMode>('chat');
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark'); 
  const [isPromptLibraryOpen, setIsPromptLibraryOpen] = useState(false);
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('howsay_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [customPrompts, setCustomPrompts] = useState<PromptTemplate[]>(() => {
      const saved = localStorage.getItem('howsay_custom_prompts');
      return saved ? JSON.parse(saved) : [];
  });

  // Load custom tools for profile count display
  const [customTools, setCustomTools] = useState<Tool[]>(() => {
      const saved = localStorage.getItem('howsay_custom_tools');
      return saved ? JSON.parse(saved) : [];
  });
  
  const [favoritePromptIds, setFavoritePromptIds] = useState<string[]>(() => {
      const saved = localStorage.getItem('howsay_fav_prompts');
      return saved ? JSON.parse(saved) : [];
  });

  const [primaryMessages, setPrimaryMessages] = useState<Message[]>([]);
  const [secondaryMessages, setSecondaryMessages] = useState<Message[]>([]);
  
  const [isStreaming, setIsStreaming] = useState(false);
  const [promptInput, setPromptInput] = useState('');

  const visibleModels = AVAILABLE_MODELS.filter(m => 
      m.region === 'domestic' || (m.region === 'international' && settings.internationalAllowed)
  );

  const currentPrimaryModel = visibleModels.find(m => m.id === settings.primaryModel) || visibleModels[0];
  const currentSecondaryModel = visibleModels.find(m => m.id === settings.secondaryModel) || visibleModels[1];
  
  const allPrompts = [...customPrompts, ...PROMPT_LIBRARY]; 

  const isArena = false; 
  const [isArenaMode, setIsArenaMode] = useState(false);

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
      setIsArenaMode(!isArenaMode);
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

      const defaultEndpoint = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
      const endpoint = settings.customBaseUrl ? settings.customBaseUrl : defaultEndpoint;
      
      let apiModelId = 'qwen-max'; 
      if (model.id === 'deepseek') apiModelId = 'deepseek-v3';
      if (model.id === 'qwen') apiModelId = 'qwen-max'; 
      
      const apiKey = settings.apiKeys[model.provider] || BUILTIN_API_KEY;

      await streamOpenAICompatible(
          endpoint,
          apiModelId,
          finalPrompt,
          apiKey,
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

        if (isArenaMode && currentSecondaryModel.type === 'api-supported') {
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

  const isLeftApi = currentPrimaryModel.type === 'api-supported';
  const isRightApi = currentSecondaryModel.type === 'api-supported';

  const renderGlobalInput = () => {
      if (activePage !== 'chat') return false;
      if (!isArenaMode && isLeftApi) return true; 
      if (isArenaMode && isLeftApi && isRightApi) return true; 
      return false;
  }

  const renderLeftLocalInput = isArenaMode && isLeftApi && !isRightApi;
  const renderRightLocalInput = isArenaMode && !isLeftApi && isRightApi;

  const inputProps = {
      themeMode,
      promptInput,
      setPromptInput,
      isStreaming,
      handleSend,
      onOpenLibrary: () => setIsPromptLibraryOpen(true),
      prompts: allPrompts
  };

  return (
    <div className={`flex h-screen w-screen overflow-hidden relative transition-colors duration-500 bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans`}>
      
      {/* Sidebar - Fixed Position */}
      <div className={`fixed bottom-0 left-0 w-full md:w-[80px] md:top-0 md:h-full z-[70]`}>
         <Sidebar 
            activePage={activePage} 
            onNavigate={(p) => setActivePage(p)} 
            themeMode={themeMode}
         />
      </div>

      {/* Prompt Library Modal */}
      <PromptLibraryModal 
          isOpen={isPromptLibraryOpen}
          onClose={() => setIsPromptLibraryOpen(false)}
          prompts={allPrompts}
          onSelect={(content) => { setPromptInput(content); setIsPromptLibraryOpen(false); }}
          themeMode={themeMode}
          favorites={favoritePromptIds}
          onToggleFav={togglePromptFavorite}
      />

      <main className="flex-1 h-full relative z-0 flex flex-col pl-0 md:pl-[80px]">
         
         {/* --- Chat Page Logic --- */}
         {activePage === 'chat' && (
             <>
                 {/* Top Bar (Liquid) - Model Selector */}
                 <div className="absolute top-4 md:top-6 w-full z-40 flex justify-center pointer-events-none px-4 md:px-0">
                     <div className={`
                        pointer-events-auto flex items-center relative
                        backdrop-blur-xl border
                        rounded-full p-1.5 transition-all duration-300
                        ${isLight 
                            ? 'bg-white/90 border-indigo-50 shadow-sm shadow-indigo-100/50' 
                            : 'bg-black/80 border-white/10 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]'}
                        ${isArenaMode ? 'gap-0 pr-3' : 'gap-0 pr-2'}
                     `}>
                         <div className="px-1" id="model-selector-trigger">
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
                                    ${isArenaMode 
                                        ? (isLight ? 'bg-black text-white shadow-lg' : 'bg-white text-black shadow-lg shadow-white/20')
                                        : (isLight ? 'text-indigo-300 hover:bg-indigo-50 hover:text-indigo-600' : 'text-gray-600 hover:text-white hover:bg-white/10')}
                                `}
                            >
                                 {isArenaMode ? <X size={14} strokeWidth={3} /> : <Swords size={16} />}
                            </button>
                         </div>

                         {/* Secondary Selector */}
                         <div className={`
                             overflow-hidden transition-all duration-300 flex items-center
                             ${isArenaMode ? 'w-[160px] opacity-100 pl-1' : 'w-0 opacity-0 pl-0'}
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

                 {/* Chat Content */}
                 <div className="flex-1 relative w-full h-full flex flex-col md:flex-row">
                   {/* Left Panel */}
                   <div className={`relative h-full transition-all duration-500 ease-out ${isArenaMode ? 'h-1/2 md:h-full md:w-1/2 border-b md:border-b-0 md:border-r border-gray-200 dark:border-white/10' : 'w-full'}`}>
                       <ModelViewport 
                          model={currentPrimaryModel} 
                          messages={primaryMessages} 
                          showInput={renderLeftLocalInput}
                          hasPaddingBottom={renderLeftLocalInput || renderGlobalInput()}
                          themeMode={themeMode}
                          inputProps={inputProps}
                          onSelectModel={(id) => setSettings(s => ({...s, primaryModel: id}))}
                          availableModels={visibleModels}
                        />
                   </div>

                   {/* Right Panel (Arena) */}
                   {isArenaMode && (
                       <div className="relative h-1/2 md:h-full w-full md:w-1/2">
                          <ModelViewport 
                            model={currentSecondaryModel} 
                            messages={secondaryMessages} 
                            showInput={renderRightLocalInput}
                            hasPaddingBottom={renderRightLocalInput || renderGlobalInput()}
                            themeMode={themeMode}
                            inputProps={inputProps}
                            onSelectModel={(id) => setSettings(s => ({...s, secondaryModel: id}))}
                            availableModels={visibleModels}
                          />
                       </div>
                   )}

                   {/* Global Input */}
                   {renderGlobalInput() && (
                      <div className="absolute bottom-24 md:bottom-10 left-0 right-0 z-[100] flex justify-center pointer-events-none px-2 md:px-4">
                          <InputBar {...inputProps} />
                      </div>
                   )}
                </div>
             </>
         )}

         {/* --- Other Pages --- */}
         {activePage === 'tools' && <ToolStation themeMode={themeMode} />}
         {activePage === 'lab' && <Laboratory themeMode={themeMode} />}
         {activePage === 'me' && (
             <Profile 
                 settings={settings}
                 onSaveSettings={setSettings}
                 themeMode={themeMode}
                 setThemeMode={(mode) => setThemeMode(mode === 'light' ? 'light' : 'dark')}
                 favoritePrompts={favoritePromptIds}
                 allPrompts={allPrompts}
                 customTools={customTools}
             />
         )}

      </main>
      
    </div>
  );
}

export default App;
