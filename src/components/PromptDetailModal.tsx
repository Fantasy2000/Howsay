
import React from 'react';
import { XCircle, Bookmark, Copy, Zap } from 'lucide-react';
import { PromptTemplate } from '../types';

interface PromptDetailModalProps {
    prompt: PromptTemplate | null;
    isOpen: boolean;
    onClose: () => void;
    onUse: (content: string) => void;
    onCopy: (content: string, id: string) => void;
    isFav: boolean;
    onToggleFav: (e: React.MouseEvent) => void;
    themeMode: 'dark' | 'light' | 'cyber';
}

export const PromptDetailModal: React.FC<PromptDetailModalProps> = ({ 
    prompt, 
    isOpen, 
    onClose, 
    onUse, 
    onCopy,
    isFav,
    onToggleFav,
    themeMode 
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
