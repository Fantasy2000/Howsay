
import React from 'react';
import { MessageSquare, Compass, FlaskConical, User } from 'lucide-react';

interface SidebarProps {
  activePage: 'chat' | 'tools' | 'lab' | 'me';
  onNavigate: (page: 'chat' | 'tools' | 'lab' | 'me') => void;
  themeMode: 'dark' | 'light' | 'cyber';
}

interface NavItemConfig {
    id: 'chat' | 'tools' | 'lab' | 'me';
    label: string;
    icon: any;
    color: string; // Tailwind text color class
    bgColor: string; // Tailwind bg color class for active state
    shadow: string; // Shadow color
}

const NAV_ITEMS: NavItemConfig[] = [
    { 
        id: 'tools', 
        label: '导航', 
        icon: Compass, 
        color: 'text-emerald-500', 
        bgColor: 'bg-emerald-500/10',
        shadow: 'shadow-emerald-500/20'
    },
    { 
        id: 'chat', 
        label: '对话', 
        icon: MessageSquare, 
        color: 'text-blue-500', 
        bgColor: 'bg-blue-500/10',
        shadow: 'shadow-blue-500/20'
    },
    { 
        id: 'lab', 
        label: '实验室', 
        icon: FlaskConical, 
        color: 'text-violet-500', 
        bgColor: 'bg-violet-500/10',
        shadow: 'shadow-violet-500/20'
    },
    { 
        id: 'me', 
        label: '我的', 
        icon: User, 
        color: 'text-orange-500', 
        bgColor: 'bg-orange-500/10',
        shadow: 'shadow-orange-500/20'
    },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  themeMode,
}) => {
  const isLight = themeMode === 'light';
  
  // Container Styles
  const desktopContainerStyle = isLight 
    ? 'md:bg-white/80 md:border-r md:border-gray-100'
    : 'md:bg-black/80 md:border-r md:border-white/10';

  const mobileContainerStyle = isLight
    ? 'bg-white/95 border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]'
    : 'bg-[#0a0a0a]/95 border-t border-white/10 shadow-[0_-4px_20px_rgba(0,0,0,0.5)]';

  return (
    <nav className={`
        w-full h-full md:backdrop-blur-xl z-50
        flex md:flex-col
        ${desktopContainerStyle}
    `}>
        {/* Mobile: Full width bottom bar container */}
        <div className={`
            md:hidden fixed bottom-0 left-0 w-full h-[80px] pb-4 px-6
            flex flex-row items-center justify-around
            backdrop-blur-xl transition-all duration-300
            ${mobileContainerStyle}
        `}>
            {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                    <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className={`
                            flex flex-col items-center justify-center gap-1 w-16 h-full relative group
                            transition-all duration-300 active:scale-90
                        `}
                    >
                        {/* Mobile Icon Background (Active) */}
                        <div className={`
                            absolute top-2 w-12 h-8 rounded-full transition-all duration-300 opacity-0 scale-50
                            ${isActive ? `opacity-100 scale-100 ${item.bgColor}` : ''}
                        `}></div>

                        <div className={`relative z-10 transition-colors duration-300 ${isActive ? item.color : (isLight ? 'text-gray-400' : 'text-gray-500')}`}>
                            <item.icon 
                                size={24} 
                                strokeWidth={isActive ? 2.5 : 2} 
                                className={`transition-transform duration-300 ${isActive ? '-translate-y-1' : ''}`}
                            />
                        </div>
                        <span className={`
                            relative z-10 text-[10px] font-medium transition-all duration-300
                            ${isActive ? `${item.color} translate-y-0` : 'text-gray-400 translate-y-1 opacity-80'}
                        `}>
                            {item.label}
                        </span>
                    </button>
                );
            })}
        </div>

        {/* Desktop: Vertically Centered Sidebar */}
        <div className="hidden md:flex flex-col items-center justify-center w-full h-full gap-8">
            {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                    <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className={`
                            group relative flex items-center justify-center w-12 h-12 rounded-2xl transition-all duration-300 ease-out
                            hover:-translate-y-1 active:scale-95 active:translate-y-0
                            ${isActive 
                                ? `${isLight ? 'bg-white' : 'bg-[#1a1a1a]'} ${item.color} ${item.shadow} shadow-lg ring-1 ${isLight ? 'ring-gray-100' : 'ring-white/10'}` 
                                : (isLight ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100' : 'text-gray-600 hover:text-gray-300 hover:bg-white/5')}
                        `}
                    >
                        {/* Icon */}
                        <item.icon 
                            size={22} 
                            strokeWidth={isActive ? 2.5 : 2} 
                            className={`transition-all duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
                        />

                        {/* Desktop Hover Tooltip */}
                        <div className={`
                            absolute left-full ml-5 px-3 py-1.5 rounded-xl text-xs font-bold tracking-wide whitespace-nowrap
                            opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 
                            translate-x-[-10px] group-hover:translate-x-0 z-50 shadow-xl border
                            ${isLight 
                                ? 'bg-white text-black border-gray-100' 
                                : 'bg-[#111] text-white border-white/10'}
                        `}>
                            {item.label}
                            {/* Tiny Arrow */}
                            <div className={`
                                absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-3 rotate-45 border-l border-b
                                ${isLight 
                                    ? 'bg-white border-gray-100' 
                                    : 'bg-[#111] border-white/10'}
                            `}></div>
                        </div>
                        
                        {/* Active Indicator Dot (Desktop) */}
                        {isActive && (
                            <div className={`absolute -right-1 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full opacity-0 ${item.bgColor.replace('/10', '')}`} />
                        )}
                    </button>
                );
            })}
        </div>
    </nav>
  );
};
