
import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { PromptTemplate } from '../types';

interface FloatingPromptOverlayProps {
    prompts: PromptTemplate[];
    themeMode: 'dark' | 'light' | 'cyber';
}

export const FloatingPromptOverlay: React.FC<FloatingPromptOverlayProps> = ({ prompts, themeMode }) => {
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
