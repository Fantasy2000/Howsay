
import React, { useRef, useEffect, memo } from 'react';
import { ModelConfig, Message, PromptTemplate } from '../types';
import { WebFrame } from './WebFrame';
import { MessageBubble } from './MessageBubble';
import { InputBar } from './InputBar';
import { FloatingPromptOverlay } from './FloatingPromptOverlay';

interface ModelViewportProps {
    model: ModelConfig;
    messages: Message[];
    showInput: boolean;
    hasPaddingBottom?: boolean;
    themeMode: 'dark' | 'light' | 'cyber';
    inputProps?: any;
    allPrompts?: PromptTemplate[];
}

export const ModelViewport = memo(({ 
    model, 
    messages, 
    showInput,
    hasPaddingBottom = true,
    themeMode,
    inputProps,
    allPrompts = []
}: ModelViewportProps) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const isLight = themeMode === 'light';

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (model.type === 'web-only') {
        return (
            <div className="w-full h-full relative bg-black">
                <WebFrame model={model} />
                <FloatingPromptOverlay prompts={allPrompts} themeMode={themeMode} />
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
