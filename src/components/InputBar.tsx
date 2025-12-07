
import React, { useState, useRef, memo } from 'react';
import { Bot, Sparkles, ArrowRight } from 'lucide-react';
import { PromptTemplate } from '../types';

interface InputBarProps {
    compact?: boolean;
    themeMode: 'dark' | 'light' | 'cyber';
    promptInput: string;
    setPromptInput: (val: string) => void;
    isStreaming: boolean;
    handleSend: () => void;
    prompts: PromptTemplate[];
}

export const InputBar = memo(({ 
    compact = false, 
    themeMode, 
    promptInput, 
    setPromptInput, 
    isStreaming, 
    handleSend,
    prompts
}: InputBarProps) => {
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
