
import React, { useState } from 'react';
import { Search, X, BookOpen, Sparkles, Bookmark, Copy, Maximize2, Check } from 'lucide-react';
import { PromptTemplate } from '../types';

interface PromptLibraryModalProps {
    isOpen: boolean;
    onClose: () => void;
    prompts: PromptTemplate[];
    onSelect: (content: string) => void;
    themeMode: 'light' | 'dark' | 'cyber';
    favorites: string[];
    onToggleFav: (id: string, e: React.MouseEvent) => void;
}

export const PromptLibraryModal: React.FC<PromptLibraryModalProps> = ({
    isOpen,
    onClose,
    prompts,
    onSelect,
    themeMode,
    favorites,
    onToggleFav
}) => {
    const isLight = themeMode === 'light';
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<'all' | 'fav'>('all');
    const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

    if (!isOpen) return null;

    const filteredPrompts = prompts.filter(p => {
        const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.scenario.toLowerCase().includes(search.toLowerCase());
        const matchFilter = filter === 'all' || (filter === 'fav' && favorites.includes(p.id));
        return matchSearch && matchFilter;
    });

    const handleCopy = (e: React.MouseEvent, content: string, id: string) => {
        e.stopPropagation();
        navigator.clipboard.writeText(content);
        setCopyFeedback(id);
        setTimeout(() => setCopyFeedback(null), 1500);
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 md:p-12 bg-black/60 backdrop-blur-md animate-in fade-in duration-200" onClick={onClose}>
            <div 
                className={`w-full max-w-6xl h-full max-h-[90vh] flex flex-col rounded-[32px] shadow-2xl overflow-hidden relative transition-all scale-100 ${isLight ? 'bg-white' : 'bg-[#0a0a0a] border border-white/10'}`}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className={`p-4 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6 border-b ${isLight ? 'border-gray-100 bg-white' : 'border-white/5 bg-[#0a0a0a]'}`}>
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center text-xl md:text-2xl ${isLight ? 'bg-blue-50 text-blue-600' : 'bg-blue-900/20 text-blue-400'}`}>
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h2 className={`text-xl md:text-2xl font-black ${isLight ? 'text-black' : 'text-white'}`}>提示词库</h2>
                            <p className="text-[10px] md:text-xs text-gray-500 font-bold uppercase tracking-widest">PROMPT LIBRARY</p>
                        </div>
                        
                        <button onClick={onClose} className={`ml-auto md:hidden w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isLight ? 'bg-gray-100 text-black' : 'bg-white/10 text-white'}`}>
                            <X size={18} />
                        </button>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-1 md:w-64">
                            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="搜索提示词..."
                                className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-xs font-bold outline-none border transition-all ${isLight ? 'bg-gray-50 border-gray-200 focus:border-blue-500 text-black' : 'bg-[#151515] border-white/10 focus:border-blue-500 text-white'}`}
                            />
                        </div>
                        <div className={`flex p-1 rounded-xl border shrink-0 ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#151515] border-white/10'}`}>
                            <button 
                                onClick={() => setFilter('all')}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${filter === 'all' ? (isLight ? 'bg-white shadow text-black' : 'bg-white/10 text-white') : 'text-gray-400'}`}
                            >
                                全部
                            </button>
                            <button 
                                onClick={() => setFilter('fav')}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 ${filter === 'fav' ? (isLight ? 'bg-white shadow text-black' : 'bg-white/10 text-white') : 'text-gray-400'}`}
                            >
                                <Bookmark size={10} className="fill-current" />
                            </button>
                        </div>
                        <button onClick={onClose} className={`hidden md:flex w-10 h-10 rounded-full items-center justify-center transition-colors ${isLight ? 'hover:bg-gray-100 text-black' : 'hover:bg-white/10 text-white'}`}>
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Grid Content */}
                <div className={`flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar ${isLight ? 'bg-gray-50' : 'bg-black'}`}>
                    {/* Explicitly using grid-cols-2 for mobile (base breakpoint) */}
                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
                        {filteredPrompts.map((prompt) => {
                             const isFav = favorites.includes(prompt.id);
                             return (
                                 <div 
                                    key={prompt.id}
                                    onClick={() => { onSelect(prompt.content); onClose(); }}
                                    className={`
                                        group relative p-3 md:p-5 rounded-2xl border transition-all cursor-pointer hover:-translate-y-1 flex flex-col h-full
                                        ${isLight 
                                            ? 'bg-white border-gray-100 hover:shadow-xl hover:border-blue-200' 
                                            : 'bg-[#111] border-white/5 hover:shadow-2xl hover:border-white/20'}
                                    `}
                                 >
                                     <div className="flex justify-between items-start mb-2 md:mb-4">
                                         <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-lg md:text-xl ${isLight ? 'bg-gray-50' : 'bg-[#222]'}`}>
                                             {prompt.icon}
                                         </div>
                                         <button 
                                            onClick={(e) => onToggleFav(prompt.id, e)}
                                            className={`p-1.5 md:p-2 rounded-full transition-colors ${isFav ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-600 hover:text-yellow-500'}`}
                                         >
                                             <Bookmark size={14} className={isFav ? "fill-current" : ""} />
                                         </button>
                                     </div>
                                     <h3 className={`font-bold text-sm md:text-lg mb-0.5 md:mb-1 truncate ${isLight ? 'text-black' : 'text-white'}`}>{prompt.title}</h3>
                                     <p className="text-[10px] md:text-xs text-gray-400 mb-2 md:mb-4 line-clamp-1">{prompt.scenario}</p>
                                     <div className={`text-[10px] md:text-sm leading-relaxed line-clamp-3 mb-3 md:mb-4 font-mono opacity-80 flex-1 ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>
                                         {prompt.content}
                                     </div>
                                     <div className="flex items-center gap-2 mt-auto">
                                         <button className={`flex-1 py-1.5 md:py-2 rounded-lg text-[10px] md:text-xs font-bold transition-colors ${isLight ? 'bg-black text-white hover:bg-gray-800' : 'bg-white text-black hover:bg-gray-200'}`}>
                                             使用
                                         </button>
                                         <button 
                                            onClick={(e) => handleCopy(e, prompt.content, prompt.id)}
                                            className={`w-7 h-7 md:w-8 md:h-8 flex items-center justify-center rounded-lg border transition-colors ${isLight ? 'border-gray-200 hover:border-black' : 'border-white/10 hover:border-white'}`}
                                         >
                                             {copyFeedback === prompt.id ? <Check size={12} /> : <Copy size={12} />}
                                         </button>
                                     </div>
                                 </div>
                             );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
