import React from 'react';
import { MessageSquare, Book, Palette, Settings, Compass, Swords } from 'lucide-react';

interface SidebarProps {
  activePage: 'chat' | 'agents' | 'arena' | 'tools';
  onNavigate: (page: 'chat' | 'agents' | 'arena' | 'tools') => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  themeMode: 'dark' | 'light' | 'cyber';
}

interface NavButtonProps {
    id: string;
    icon: any;
    label: string;
    active: boolean;
    isLight: boolean;
    onClick: () => void;
}

const NavButton: React.FC<NavButtonProps> = ({ id, icon: Icon, label, active, isLight, onClick }) => {
    return (
        <button
          onClick={onClick}
          className={`
            group relative flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 ease-out
            ${active 
                ? (isLight ? 'bg-black text-white shadow-lg' : 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.2)]') 
                : (isLight ? 'text-gray-400 hover:text-black hover:bg-gray-100' : 'text-gray-600 hover:text-white hover:bg-white/10')}
          `}
        >
            {/* Icon */}
            <Icon 
                size={20} 
                strokeWidth={active ? 2.5 : 2} 
                className="transition-transform duration-300 group-hover:scale-110"
            />

            {/* Hover Tooltip (Bubble) - Desktop Only */}
            <div className={`
                hidden md:block absolute left-full ml-4 px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide whitespace-nowrap
                opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 translate-x-[-10px] group-hover:translate-x-0 z-50
                ${isLight 
                    ? 'bg-black text-white' 
                    : 'bg-white text-black'}
            `}>
                {label}
                {/* Tiny Arrow */}
                <div className={`
                    absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rotate-45
                    ${isLight ? 'bg-black' : 'bg-white'}
                `}></div>
            </div>
        </button>
    );
};

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  onToggleTheme,
  onOpenSettings,
  themeMode,
}) => {
  const isLight = themeMode === 'light';
  
  // Container: Minimalist border
  const containerStyle = isLight 
    ? 'bg-white/95 border-t md:border-t-0 md:border-r border-gray-100'
    : 'bg-[#000000]/95 border-t md:border-t-0 md:border-r border-white/10';

  // Navigation Items
  const navItems = [
    { id: 'tools', label: 'AI 导航', icon: Compass },
    { id: 'chat', label: '对话', icon: MessageSquare },
    { id: 'agents', label: '提示词', icon: Book },
  ];

  return (
    <div className={`
        flex md:flex-col flex-row items-center justify-center
        p-2 md:py-6 gap-2 md:gap-4
        h-full w-full
        ${containerStyle}
        backdrop-blur-xl z-50
    `}>
        {/* Middle: Navigation Items */}
        <div className="flex md:flex-col flex-row items-center gap-1.5 md:gap-3 justify-center w-full md:w-auto mt-0 md:mt-4">
            {navItems.map(item => (
                <NavButton 
                    key={item.id}
                    id={item.id} 
                    icon={item.icon} 
                    label={item.label} 
                    active={activePage === item.id}
                    isLight={isLight}
                    onClick={() => onNavigate(item.id as any)}
                />
            ))}
            
            {/* Visual Divider */}
             <div className={`
                md:w-8 md:h-[1px] w-[1px] h-6 
                mx-1 md:mx-0 md:my-2
                ${isLight ? 'bg-gray-200' : 'bg-white/10'}
            `}></div>

            {/* Bottom: Settings & Theme (Now part of the main centered flow) */}
            <button 
                onClick={onToggleTheme}
                className={`
                    w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                    ${isLight ? 'text-gray-400 hover:bg-gray-100 hover:text-black' : 'text-gray-600 hover:text-white hover:bg-white/10'}
                `}
                title="切换主题"
            >
                <Palette size={20} strokeWidth={2} />
            </button>
            <button 
                onClick={onOpenSettings}
                className={`
                    w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300
                    ${isLight ? 'text-gray-400 hover:bg-gray-100 hover:text-black' : 'text-gray-600 hover:text-white hover:bg-white/10'}
                `}
                title="设置"
            >
                <Settings size={20} strokeWidth={2} />
            </button>
        </div>
    </div>
  );
};