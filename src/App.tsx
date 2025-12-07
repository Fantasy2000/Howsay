
import React, { useState, useEffect } from 'react';
import { Swords, X, BookOpen, Plus, Trash2, Check, Copy, Maximize2, Bookmark } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

import { Sidebar } from './components/Sidebar';
import { SettingsModal } from './components/SettingsModal';
import { ToolStation } from './components/ToolStation';
import { AdminPanel } from './components/AdminPanel';
import { PromptDetailModal } from './components/PromptDetailModal';
import { CustomModelSelector } from './components/CustomModelSelector';
import { InputBar } from './components/InputBar';
import { ModelViewport } from './components/ModelViewport';

import { AppSettings, Message, ModelConfig, PromptTemplate, Tool } from './types';
import { AVAILABLE_MODELS, PROMPT_LIBRARY, BUILTIN_API_KEY, TOOLS_DB } from './constants';
import { streamOpenAICompatible } from './services/llmService';
import { generateGeminiResponseStream } from './services/geminiService';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark', 
  apiKeys: {}, 
  primaryModel: 'deepseek', 
  secondaryModel: 'qwen', 
  internationalAllowed: false,
};

type ThemeMode = 'dark' | 'light' | 'cyber';
type PageMode = 'chat' | 'agents' | 'arena' | 'tools';

function App() {
  const [activePage, setActivePage] = useState<PageMode>('tools');
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark'); 
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showFavoritePromptsOnly, setShowFavoritePromptsOnly] = useState(false); 
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('howsay_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  // --- DATA STATE (Local Storage) ---
  const [customTools, setCustomTools] = useState<Tool[]>(() => {
      const saved = localStorage.getItem('howsay_custom_tools');
      return saved ? JSON.parse(saved) : [];
  });

  const [customPrompts, setCustomPrompts] = useState<PromptTemplate[]>(() => {
      const saved = localStorage.getItem('howsay_custom_prompts');
      return saved ? JSON.parse(saved) : [];
  });

  // Effects to save to LS
  useEffect(() => {
    localStorage.setItem('howsay_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('howsay_custom_tools', JSON.stringify(customTools));
  }, [customTools]);

  useEffect(() => {
    localStorage.setItem('howsay_custom_prompts', JSON.stringify(customPrompts));
  }, [customPrompts]);

  const [favoritePromptIds, setFavoritePromptIds] = useState<string[]>(() => {
      const saved = localStorage.getItem('howsay_fav_prompts');
      return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
      localStorage.setItem('howsay_fav_prompts', JSON.stringify(favoritePromptIds));
  }, [favoritePromptIds]);
  
  useEffect(() => {
      document.body.className = `theme-${themeMode}`;
  }, [themeMode]);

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
  
  // MERGE CONSTANTS WITH CUSTOM DATA
  const allTools = [...customTools, ...TOOLS_DB];
  const allPrompts = [...customPrompts, ...PROMPT_LIBRARY];
  
  let displayedPrompts = allPrompts;
  if (showFavoritePromptsOnly) {
      displayedPrompts = displayedPrompts.filter(p => favoritePromptIds.includes(p.id));
  }

  const isArena = activePage === 'arena';
  const isLight = themeMode === 'light';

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
      setCustomPrompts(prev => [prompt, ...prev]);
      setNewPrompt({ title: '', icon: '📝', content: '' });
      setShowAddPrompt(false);
  };

  const handleDeletePrompt = (id: string) => {
      setCustomPrompts(prev => prev.filter(p => p.id !== id));
  };

  // --- Handlers for Admin Panel (Tools) ---
  const handleAddTool = (newTool: Tool) => {
       setCustomTools(prev => [newTool, ...prev]);
  };

  const handleDeleteTool = (id: string) => {
      setCustomTools(prev => prev.filter(t => t.id !== id));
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
      
      <div className={`fixed bottom-0 left-0 w-full md:w-[80px] md:top-0 md:h-full z-[70]`}>
         <Sidebar 
            activePage={activePage} 
            onNavigate={(p) => {
                if (p === 'arena') { if (!isArena) toggleArena(); } 
                else { setActivePage(p); if (isArena && p === 'chat') toggleArena(); }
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

      <AdminPanel 
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        tools={customTools}
        prompts={customPrompts}
        onAddTool={handleAddTool}
        onDeleteTool={handleDeleteTool}
        onAddPrompt={(p) => setCustomPrompts(prev => [p, ...prev])}
        onDeletePrompt={handleDeletePrompt}
        isApiOnline={false}
      />
      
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
         
         {/* Admin Trigger (Secret) */}
         <button 
            onClick={() => setIsAdminOpen(true)}
            className="fixed top-4 right-4 z-[999] w-8 h-8 rounded-full hover:bg-black/5 dark:hover:bg-white/5 opacity-0 hover:opacity-100 transition-all"
         />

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

                     <div className={`overflow-hidden transition-all duration-300 flex items-center ${isArena ? 'w-[160px] opacity-100 pl-1' : 'w-0 opacity-0 pl-0'}`}>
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

         {/* Prompt Library View */}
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
                                className={`w-12 h-12 flex items-center justify-center rounded-2xl font-bold transition-all border ${showFavoritePromptsOnly ? (isLight ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-blue-600 text-white border-blue-600') : (isLight ? 'bg-white text-gray-400 border-gray-200 hover:text-black hover:border-gray-300' : 'bg-transparent text-gray-500 border-transparent hover:bg-white/5 hover:text-white')}`}
                            >
                                <Bookmark size={20} className={showFavoritePromptsOnly ? "fill-current" : ""} />
                            </button>
                            <button 
                                onClick={() => setShowAddPrompt(true)}
                                className={`px-6 py-3 rounded-2xl font-bold transition-all hover:scale-105 w-full md:w-auto border shadow-lg ${isLight ? 'bg-white text-black border-gray-200 hover:border-indigo-200' : 'bg-[#111] text-white border-white/10 hover:border-blue-500/30'}`}
                            >
                                <div className="relative flex items-center justify-center gap-2"><Plus size={16} strokeWidth={3} /> 新增</div>
                            </button>
                         </div>
                     </div>

                     {/* Add Prompt Modal */}
                     {showAddPrompt && (
                         <div className={`mb-12 p-8 rounded-[32px] border backdrop-blur-xl animate-in fade-in slide-in-from-top-8 ${isLight ? 'bg-white border-gray-100 shadow-xl' : 'bg-[#111] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]'}`}>
                             {/* ... Simple inline form content ... */}
                             <div className="space-y-4">
                                 <div className="flex gap-4">
                                    <input value={newPrompt.icon} onChange={e => setNewPrompt({...newPrompt, icon: e.target.value})} placeholder="Emoji" className={`w-24 border rounded-xl p-4 text-center text-xl focus:outline-none transition-colors ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#050505] border-white/10 text-white focus:border-white/30'}`} />
                                    <input value={newPrompt.title} onChange={e => setNewPrompt({...newPrompt, title: e.target.value})} placeholder="标题" className={`flex-1 border rounded-xl p-4 focus:outline-none transition-colors ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#050505] border-white/10 text-white focus:border-white/30'}`} />
                                 </div>
                                 <textarea value={newPrompt.content} onChange={e => setNewPrompt({...newPrompt, content: e.target.value})} placeholder="内容..." className={`w-full h-40 border rounded-xl p-4 focus:outline-none resize-none font-mono text-sm leading-relaxed ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#050505] border-white/10 text-white focus:border-white/30'}`} />
                                 <div className="flex justify-end gap-3 pt-4">
                                     <button onClick={() => setShowAddPrompt(false)} className="px-6 py-3 rounded-xl text-gray-500 hover:bg-white/10 transition-colors font-bold text-sm">取消</button>
                                     <button onClick={handleAddPrompt} className={`px-8 py-3 rounded-xl font-bold transition-all text-sm shadow-lg ${isLight ? 'bg-black text-white' : 'bg-white text-black'}`}>保存</button>
                                 </div>
                             </div>
                         </div>
                     )}

                     <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
                        {displayedPrompts.map((prompt, idx) => {
                            const isFav = favoritePromptIds.includes(prompt.id);
                            const colorClass = cardColors[idx % cardColors.length];
                            return (
                                <div 
                                    key={prompt.id} 
                                    onClick={() => setViewPrompt(prompt)}
                                    className={`relative rounded-[20px] border transition-all duration-300 group hover:-translate-y-1 bg-gradient-to-br cursor-pointer ${isLight ? `bg-white ${colorClass} hover:shadow-lg` : `bg-[#0a0a0a] ${colorClass} hover:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)]`} p-3 flex flex-col justify-between h-full md:p-6 md:min-h-[220px]`}
                                >
                                     {/* Desktop */}
                                     <div className="hidden md:flex flex-col h-full">
                                          <div className="flex items-center justify-between mb-4">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl border ${isLight ? 'bg-white/60 border-white/50' : 'bg-white/5 border-white/5'}`}>{prompt.icon}</div>
                                                <button onClick={(e) => { e.stopPropagation(); togglePromptFavorite(prompt.id, e); }}>
                                                    <Bookmark size={18} className={isFav ? "fill-current text-yellow-500" : "text-transparent group-hover:text-gray-300"} />
                                                </button>
                                          </div>
                                          <h3 className={`text-lg font-bold mb-2 ${isLight?'text-black':'text-white'}`}>{prompt.title}</h3>
                                          <div className={`text-sm mb-4 line-clamp-3 leading-relaxed ${isLight?'text-gray-600':'text-gray-400'}`}>{prompt.content}</div>
                                          <div className="mt-auto flex items-center gap-3">
                                               <button onClick={(e) => { e.stopPropagation(); handleUsePrompt(prompt.content); }} className={`flex-1 py-2 rounded-xl font-bold text-sm transition-colors ${isLight ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}>立即使用</button>
                                               <button onClick={(e) => { e.stopPropagation(); handleCopyPrompt(prompt.content, prompt.id); }} className={`w-10 h-10 rounded-xl flex items-center justify-center border ${isLight ? 'border-gray-200 text-gray-500 hover:border-black hover:text-black' : 'border-white/10 text-gray-500 hover:border-white hover:text-white'}`}>{copyFeedback === prompt.id ? <Check size={16} /> : <Copy size={16} />}</button>
                                          </div>
                                     </div>
                                     {/* Mobile */}
                                     <div className="md:hidden flex flex-col h-full justify-between">
                                        <div className="flex items-start gap-3 mb-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border transition-colors ${isLight ? 'bg-white/60 border-white/50' : 'bg-white/5 border-white/5'}`}>{prompt.icon}</div>
                                            <div className="flex-1 min-w-0 pt-0.5">
                                                <h3 className={`text-sm font-bold truncate leading-tight mb-1 ${isLight ? 'text-black' : 'text-white'}`}>{prompt.title}</h3>
                                                <p className={`text-[10px] truncate opacity-60 font-medium ${isLight ? 'text-black' : 'text-white'}`}>{prompt.scenario}</p>
                                            </div>
                                        </div>
                                        <button onClick={(e) => { e.stopPropagation(); togglePromptFavorite(prompt.id, e); }} className={`absolute top-2 right-2 p-1.5 rounded-full transition-all ${isFav ? 'text-yellow-500' : 'text-transparent group-hover:text-gray-400 hover:text-yellow-500'}`}><Bookmark size={14} className={isFav ? "fill-current" : ""} /></button>
                                        <div className="flex items-center gap-2 mt-auto">
                                            <button onClick={(e) => { e.stopPropagation(); handleCopyPrompt(prompt.content, prompt.id); }} className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm ${isLight ? 'bg-white text-indigo-600 border border-indigo-100' : 'bg-white/10 text-white border border-white/10'}`}>{copyFeedback === prompt.id ? <Check size={12} /> : <Copy size={12} />} 复制</button>
                                            <button onClick={(e) => { e.stopPropagation(); setViewPrompt(prompt); }} className={`w-12 py-2 flex items-center justify-center rounded-lg transition-all border ${isLight ? 'bg-transparent border-gray-200 text-gray-400' : 'bg-transparent border-white/10 text-gray-500'}`}><Maximize2 size={12} /></button>
                                        </div>
                                     </div>
                                    {prompt.isCustom && <button onClick={(e) => {e.stopPropagation(); handleDeletePrompt(prompt.id);}} className="absolute -top-1 -right-1 p-1.5 bg-red-500 rounded-full text-white shadow-md opacity-0 group-hover:opacity-100 transition-all z-20 scale-75 hover:scale-100"><Trash2 size={10} /></button>}
                                </div>
                            );
                        })}
                     </div>
                </div>
             </div>
         ) : activePage === 'tools' ? (
             <ToolStation 
                themeMode={themeMode} 
                tools={allTools}
                onAddTool={handleAddTool}
                onDeleteTool={handleDeleteTool}
             />
         ) : (
            <div className="flex-1 relative w-full h-full flex flex-col md:flex-row">
               <div className={`relative h-full transition-all duration-500 ease-out ${isArena ? 'h-1/2 md:h-full md:w-1/2 border-b md:border-b-0 md:border-r border-gray-200 dark:border-white/10' : 'w-full'}`}>
                   <ModelViewport 
                      model={currentPrimaryModel} 
                      messages={primaryMessages} 
                      showInput={renderLeftLocalInput}
                      hasPaddingBottom={renderLeftLocalInput || renderGlobalInput()}
                      themeMode={themeMode}
                      inputProps={inputProps}
                      allPrompts={allPrompts}
                    />
               </div>
               {isArena && (
                   <div className="relative h-1/2 md:h-full w-full md:w-1/2">
                      <ModelViewport 
                        model={currentSecondaryModel} 
                        messages={secondaryMessages} 
                        showInput={renderRightLocalInput}
                        hasPaddingBottom={renderRightLocalInput || renderGlobalInput()}
                        themeMode={themeMode}
                        inputProps={inputProps}
                        allPrompts={allPrompts}
                      />
                   </div>
               )}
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
