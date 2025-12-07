
import React, { useState, useEffect, useRef, memo } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { ModelId, ModelConfig } from '../types';

interface CustomModelSelectorProps {
    selected: ModelId;
    onChange: (id: string) => void;
    visibleModels: ModelConfig[];
    themeMode: 'dark' | 'light' | 'cyber';
}

export const CustomModelSelector = memo(({ selected, onChange, visibleModels, themeMode }: CustomModelSelectorProps) => {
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
