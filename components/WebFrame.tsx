
import React, { useState, useEffect } from 'react';
import { ModelConfig } from '../types';
import { AlertTriangle } from 'lucide-react';

interface WebFrameProps {
  model: ModelConfig;
}

export const WebFrame: React.FC<WebFrameProps> = ({ model }) => {
  const [key, setKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Reset loading state when model changes
  useEffect(() => {
      setKey(prev => prev + 1);
      setIsLoading(true);
  }, [model.url]);

  return (
    <div className="w-full h-full bg-black relative flex flex-col">
       {/* Iframe Container */}
       <div className="flex-1 relative bg-black overflow-hidden">
           <iframe
             key={key}
             src={model.url}
             className="w-full h-full border-0"
             allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; microphone; camera"
             sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-downloads allow-modals allow-presentation allow-pointer-lock"
             title={`${model.name} View`}
             onLoad={() => setIsLoading(false)}
           />
           
           {/* Creative Dark Loading Screen */}
           {isLoading && (
             <div className="absolute inset-0 z-50 bg-[#000000] flex flex-col items-center justify-center pointer-events-none select-none">
                 <div className="flex flex-col items-center justify-center relative">
                    
                    {/* Main Title: Howsay with Linear Scan Light (Reduced Size, Sans-Serif) */}
                    <h1 className="text-4xl md:text-6xl font-extrabold font-sans tracking-wide text-scan-linear uppercase">
                        Howsay
                    </h1>
                    
                    {/* Reflection Effect */}
                    <h1 className="absolute top-full left-0 right-0 text-4xl md:text-6xl font-extrabold font-sans tracking-wide text-[#1a1a1a] opacity-20 scale-y-[-0.5] blur-[2px] pointer-events-none uppercase">
                        Howsay
                    </h1>

                    {/* Subtitle: Faintly Appears (Increased Size) */}
                    <div className="mt-8 text-xs md:text-sm font-medium text-[#666] tracking-[0.6em] uppercase opacity-0 animate-fade-in-slow">
                        —— AI研究所出品 ——
                    </div>
                 </div>
             </div>
           )}

           {/* Subtle Hint for blocked iframes */}
           {!isLoading && (
               <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-500 delay-[3000ms] group">
                   <div className="bg-black/90 backdrop-blur border border-white/10 text-white/50 text-[10px] px-4 py-2 rounded-full flex items-center gap-2 cursor-pointer pointer-events-auto hover:bg-black hover:text-white transition-colors">
                       <AlertTriangle size={12} className="text-yellow-500" />
                       如页面无法显示，请点击此处跳转
                   </div>
               </div>
           )}
       </div>
    </div>
  );
};
