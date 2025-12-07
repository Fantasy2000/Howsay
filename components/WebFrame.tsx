import React, { useState, useEffect } from 'react';
import { ModelConfig } from '../types';

interface WebFrameProps {
  model: ModelConfig;
}

export const WebFrame: React.FC<WebFrameProps> = ({ model }) => {
  const [isLoading, setIsLoading] = useState(true);

  const handleLoad = () => {
    setIsLoading(false);
  };

  useEffect(() => {
    setIsLoading(true);
    // Fallback safety: Ensure loading screen disappears after 5s even if onLoad doesn't fire
    const timer = setTimeout(() => setIsLoading(false), 5000);
    return () => clearTimeout(timer);
  }, [model.url]);

  return (
    <div className="w-full h-full bg-black relative overflow-hidden group">
      {/* Loading Overlay */}
      <div 
        className={`
            absolute inset-0 z-50 flex flex-col items-center justify-center bg-black transition-all duration-500
            ${isLoading ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
        `}
      >
        <div className="relative flex flex-col items-center justify-center space-y-2">
            
            {/* Line 1: HowSay - Metallic Shimmer & Slide Up (Scaled Down) */}
            <div className="overflow-hidden p-1">
                <div className="animate-[slideUp_0.8s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 transform translate-y-full">
                    <h1 className="font-logo text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-600 via-gray-200 to-gray-600 bg-[length:200%_auto] animate-shine tracking-tighter">
                        HowSay
                    </h1>
                </div>
            </div>

            {/* Line 2: Branding - Fade In - Removed Hover/Underline effects */}
            <div className="animate-[fadeIn_1s_ease-out_0.4s_forwards] opacity-0">
                 <a 
                    href="http://www.aiyjs.com" 
                    target="_blank" 
                    rel="noreferrer"
                    className="
                        relative block px-3 py-1
                        text-[10px] md:text-xs text-gray-600 
                        tracking-[0.2em] uppercase transition-colors duration-300
                        cursor-pointer hover:text-gray-400 no-underline
                    "
                 >
                    <span className="relative z-10">AI研究所出品</span>
                 </a>
            </div>
        </div>
      </div>
      
      {/* Iframe */}
      <iframe
        src={model.url}
        className="w-full h-full border-0 block bg-black"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; microphone; camera"
        sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-downloads allow-modals"
        title={`${model.name} View`}
        onLoad={handleLoad}
      />

      <style>{`
        @keyframes slideUp {
            from { transform: translateY(100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(5px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};