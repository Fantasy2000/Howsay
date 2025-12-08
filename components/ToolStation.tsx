
import React, { useState, useEffect, useMemo, memo, useRef } from 'react';
import { Search, Plus, Trash2, Menu, X, Filter, Compass, PenTool, Database, Bot, Table, User, FileText, Image, Video, MessageCircle, Code, PenLine, Presentation, Music, Mic, Box, BarChart, Bookmark, ExternalLink, LayoutGrid, ArrowLeft } from 'lucide-react';
import { TOOLS_DB } from '../constants';
import { Tool } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface ToolStationProps {
    onBack?: () => void;
    themeMode: 'dark' | 'light' | 'cyber';
}

// --- Sub-Components ---

const CategoryBtn = memo(({ 
    id, 
    label, 
    icon, 
    active, 
    isLight, 
    onClick 
}: { 
    id: string; 
    label: string; 
    icon: React.ReactNode; 
    active: boolean; 
    isLight: boolean; 
    onClick?: () => void 
}) => (
    <button
        onClick={onClick}
        className={`
            w-full text-left px-4 py-3 text-sm transition-all duration-200 flex items-center gap-3 rounded-xl mb-1
            ${active 
                ? `font-bold ${isLight ? 'bg-black text-white shadow-md' : 'bg-white text-black shadow-white/20'}` 
                : `font-medium ${isLight ? 'text-gray-500 hover:bg-gray-100 hover:text-black' : 'text-gray-400 hover:bg-white/10 hover:text-white'}`}
        `}
    >
        <span className={`transition-transform duration-200 ${active ? 'scale-110' : ''}`}>
            {id === 'favorites' ? <Bookmark size={18} className={active ? "fill-yellow-500 text-yellow-500" : ""} /> : 
             id === 'all' ? <LayoutGrid size={18} /> : icon}
        </span>
        <span>{label}</span>
    </button>
));

const ToolCard = memo(({ 
    tool, 
    isFav, 
    isCustom, 
    isLight, 
    idx, 
    onToggleFav, 
    onDelete 
}: { 
    tool: Tool; 
    isFav: boolean; 
    isCustom: boolean; 
    isLight: boolean; 
    idx: number; 
    onToggleFav: (e: React.MouseEvent) => void; 
    onDelete: (e: React.MouseEvent) => void; 
}) => {
    // Long Press Logic
    const [isLongPressing, setIsLongPressing] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const handleTouchStart = () => {
        timerRef.current = setTimeout(() => {
            setIsLongPressing(true);
        }, 600); // 600ms long press threshold
    };

    const handleTouchEnd = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const handleCloseOverlay = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        setIsLongPressing(false);
    }

    return (
        <div 
            className={`
                group relative w-full border transition-all duration-300
                flex flex-row items-center gap-3 p-3 rounded-xl
                md:p-4 md:gap-4 md:rounded-2xl
                ${isLight 
                    ? 'bg-white border-gray-100 hover:border-black/20 hover:shadow-lg hover:-translate-y-1' 
                    : 'bg-[#0a0a0a] border-white/5 hover:bg-[#111] hover:border-white/20 hover:shadow-lg hover:-translate-y-1'}
            `}
            // Mobile Long Press Handlers
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchMove={handleTouchEnd} // Cancel if scrolling
            onContextMenu={(e) => {
                // Prevent context menu on mobile if long pressing
                if(window.innerWidth < 768) e.preventDefault();
            }}
        >
            {/* Clickable Area (Desktop) - On Mobile we use the jump button explicitly or tap */}
            <a href={tool.url} target="_blank" rel="noreferrer" className="absolute inset-0 z-0 rounded-xl md:rounded-2xl" />

            {/* Icon */}
            <div className={`
                relative z-10 shrink-0 flex items-center justify-center border transition-transform group-hover:scale-105
                w-10 h-10 text-xl rounded-lg
                md:w-12 md:h-12 md:text-2xl md:rounded-xl
                ${isLight ? 'bg-gray-50 border-gray-100' : 'bg-[#151515] border-white/5'}
            `}>
                {tool.icon}
            </div>

            {/* Content (Name & Desc) */}
            <div className="relative z-10 flex-1 min-w-0 flex flex-col justify-center">
                <div className="flex items-center gap-2">
                    <h3 className={`font-bold truncate ${isLight ? 'text-black' : 'text-white'} text-sm md:text-base`}>
                        {tool.name}
                    </h3>
                </div>
                {/* Description: Hidden on Mobile as requested */}
                <p className={`
                    hidden md:block text-xs mt-0.5 truncate
                    ${isLight ? 'text-gray-400' : 'text-gray-500'}
                `}>
                    {tool.description}
                </p>
            </div>
            
            {/* Actions */}
            <div className="relative z-20 flex items-center gap-1 md:gap-2">
                {/* Favorite: Hidden on Mobile (Default), Visible on Desktop */}
                 <button 
                    onClick={onToggleFav}
                    className={`
                        hidden md:flex p-2 rounded-full transition-colors
                        ${isFav ? 'text-yellow-500 bg-yellow-500/10' : 'text-gray-300 dark:text-gray-700 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-gray-500 dark:hover:text-gray-300'}
                    `}
                    title="收藏"
                >
                    <Bookmark size={16} className={isFav ? "fill-current" : ""} />
                </button>
                
                {/* Jump Button: Visible on Mobile & Desktop, redesigned */}
                <a 
                    href={tool.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className={`
                        flex w-8 h-8 md:w-9 md:h-9 rounded-full transition-all items-center justify-center border shadow-sm
                        ${isLight 
                            ? 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-black hover:text-white hover:border-black' 
                            : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white hover:text-black hover:border-white'}
                    `}
                    title="访问"
                    onClick={(e) => e.stopPropagation()} 
                >
                    <ExternalLink size={14} />
                </a>
            </div>
            
            {/* Desktop Delete (Custom) */}
            {isCustom && (
                <button 
                    onClick={onDelete}
                    className="absolute -top-2 -right-2 p-1.5 rounded-full bg-red-500 text-white shadow-md opacity-0 group-hover:opacity-100 transition-all z-20 scale-75 group-hover:scale-100 hidden md:flex"
                >
                    <Trash2 size={12} />
                </button>
            )}

            {/* Mobile Long Press Overlay */}
            {isLongPressing && (
                <div className="md:hidden absolute inset-0 z-30 rounded-xl backdrop-blur-md bg-black/80 flex items-center justify-center gap-6 animate-in fade-in duration-200" onClick={handleCloseOverlay}>
                    <button 
                        onClick={(e) => { onToggleFav(e); setIsLongPressing(false); }}
                        className="flex flex-col items-center gap-1 text-white animate-in zoom-in-50"
                    >
                         <div className={`p-3 rounded-full ${isFav ? 'bg-yellow-500 text-white' : 'bg-white/10 text-white'}`}>
                            <Bookmark size={20} className={isFav ? "fill-current" : ""} />
                         </div>
                         <span className="text-[10px] font-bold">{isFav ? '已收藏' : '收藏'}</span>
                    </button>
                    
                    {isCustom && (
                        <button 
                            onClick={(e) => { onDelete(e); setIsLongPressing(false); }}
                            className="flex flex-col items-center gap-1 text-white animate-in zoom-in-50 delay-75"
                        >
                            <div className="p-3 rounded-full bg-red-500/20 text-red-500">
                                <Trash2 size={20} />
                            </div>
                            <span className="text-[10px] font-bold">删除</span>
                        </button>
                    )}

                    <button 
                        onClick={handleCloseOverlay}
                        className="absolute top-1 right-1 p-2 text-white/40"
                    >
                        <X size={14} />
                    </button>
                </div>
            )}
        </div>
    );
});

// --- Main Component ---

export const ToolStation: React.FC<ToolStationProps> = ({ onBack, themeMode }) => {
  const isLight = themeMode === 'light';

  // Category Configuration - Chat moved to top
  const categories = useMemo(() => [
    { id: 'chat', label: '模型对话', icon: <MessageCircle size={18} /> },
    { id: 'prompt-tool', label: '提示词工具', icon: <PenTool size={18} /> },
    { id: 'knowledge', label: '知识库', icon: <Database size={18} /> },
    { id: 'agent-platform', label: '智能体平台', icon: <Bot size={18} /> },
    { id: 'spreadsheet', label: '表格处理', icon: <Table size={18} /> },
    { id: 'digital', label: '数字人', icon: <User size={18} /> },
    { id: 'summary', label: '智能总结', icon: <FileText size={18} /> },
    { id: 'image', label: '图像创作', icon: <Image size={18} /> },
    { id: 'video', label: '视频生成', icon: <Video size={18} /> },
    { id: 'code', label: '代码编程', icon: <Code size={18} /> },
    { id: 'search', label: '智能搜索', icon: <Search size={18} /> },
    { id: 'writing', label: '公文写作', icon: <PenLine size={18} /> },
    { id: 'ppt', label: 'PPT生成', icon: <Presentation size={18} /> },
    { id: 'music', label: '音乐生成', icon: <Music size={18} /> },
    { id: 'voice', label: '语音克隆', icon: <Mic size={18} /> },
    { id: '3d', label: '3D创作', icon: <Box size={18} /> },
    { id: 'eval', label: '模型测评', icon: <BarChart size={18} /> },
  ], []);

  const [activeCategory, setActiveCategory] = useState<string>('all'); 
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Custom Tools State
  const [customTools, setCustomTools] = useState<Tool[]>(() => {
      const saved = localStorage.getItem('howsay_custom_tools');
      return saved ? JSON.parse(saved) : [];
  });
  
  // Favorites State
  const [favorites, setFavorites] = useState<string[]>(() => {
      const saved = localStorage.getItem('howsay_fav_tools');
      return saved ? JSON.parse(saved) : [];
  });

  const [newTool, setNewTool] = useState({ name: '', url: '', icon: '🔗' });

  useEffect(() => {
      localStorage.setItem('howsay_custom_tools', JSON.stringify(customTools));
  }, [customTools]);

  useEffect(() => {
      localStorage.setItem('howsay_fav_tools', JSON.stringify(favorites));
  }, [favorites]);

  const handleAddTool = () => {
      if (!newTool.name || !newTool.url) return;
      const tool: Tool = {
          id: uuidv4(),
          category: 'chat', // Generic fallback
          name: newTool.name,
          url: newTool.url.startsWith('http') ? newTool.url : `https://${newTool.url}`,
          description: '自定义工具',
          icon: newTool.icon || '🔗',
          isHot: false
      };
      setCustomTools([...customTools, tool]);
      setNewTool({ name: '', url: '', icon: '🔗' });
      setShowAddModal(false);
  };

  const deleteCustomTool = (id: string, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setCustomTools(prev => prev.filter(t => t.id !== id));
      if (favorites.includes(id)) {
          setFavorites(prev => prev.filter(f => f !== id));
      }
  };

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setFavorites(prev => {
          if (prev.includes(id)) {
              return prev.filter(f => f !== id);
          } else {
              return [...prev, id];
          }
      });
  };

  // Helper to get tools
  const getToolsByCategory = (catId: string) => {
      const allTools = [...customTools, ...TOOLS_DB];
      if (catId === 'favorites') {
          return allTools.filter(t => favorites.includes(t.id));
      }
      return allTools.filter(t => t.category === catId);
  };

  const getAllToolsFlat = () => {
      return [...customTools, ...TOOLS_DB];
  };

  return (
    <div className="w-full h-full flex flex-col relative overflow-hidden bg-transparent font-sans">
      
      {/* --- Top Header --- */}
      <div className={`z-[60] sticky top-0 w-full transition-colors duration-300 ${isLight ? 'bg-white/95 border-b border-gray-100' : 'bg-[#000000]/95 border-b border-white/10'} backdrop-blur-md shrink-0`}>
          <div className="px-4 md:px-8 py-3 md:py-4 flex items-center justify-between gap-3 w-full">
              <div className="flex items-center gap-3">
                  {/* Mobile Menu Trigger */}
                  <button 
                    onClick={() => setIsMobileMenuOpen(true)}
                    className={`md:hidden w-10 h-10 -ml-2 rounded-full flex items-center justify-center transition-colors ${isLight ? 'text-black hover:bg-gray-100' : 'text-white hover:bg-white/10'}`}
                  >
                      <Menu size={20} />
                  </button>

                  {onBack && (
                        <button onClick={onBack} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm border ${isLight ? 'bg-white hover:bg-gray-100 border-gray-200 text-black' : 'bg-black hover:bg-white/10 border-white/20 text-white'}`}>
                            <ArrowLeft size={20} />
                        </button>
                    )}
                  
                  <div className="flex flex-col">
                      <h1 className={`text-lg md:text-2xl font-black font-logo tracking-tighter flex items-center gap-2 ${isLight ? 'text-black' : 'text-white'}`}>
                          <Compass className={`${isLight ? 'text-black' : 'text-white'}`} size={24} />
                          <span className="hidden md:inline">AI 导航</span>
                          <span className="md:hidden text-base">AI导航</span>
                      </h1>
                  </div>
              </div>

              {/* Search & Custom */}
              <div className="flex items-center gap-2 md:gap-3 flex-1 justify-end">
                    <div className="relative w-full max-w-[140px] md:max-w-xs group transition-all duration-300">
                        <Search className={`absolute left-3 md:left-4 top-1/2 -translate-y-1/2 transition-colors ${isLight ? 'text-gray-400' : 'text-gray-500 group-focus-within:text-white'}`} size={14} />
                        <input 
                            type="text" 
                            placeholder="搜索..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={`w-full rounded-full pl-9 md:pl-11 pr-4 py-2 text-xs md:text-sm font-medium focus:outline-none transition-all shadow-sm ${isLight ? 'bg-gray-100 focus:bg-white focus:ring-2 ring-black text-black' : 'bg-white/5 focus:bg-black focus:ring-1 ring-white/50 text-white'}`}
                        />
                    </div>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className={`hidden md:flex px-5 py-2.5 rounded-full font-bold text-sm transition-all items-center gap-2 shadow-lg hover:scale-105 active:scale-95 ${isLight ? 'bg-black text-white hover:bg-gray-900' : 'bg-white text-black hover:bg-gray-200'}`}
                    >
                        <Plus size={16} strokeWidth={3} /> 自定义
                    </button>
                    <button 
                        onClick={() => setShowAddModal(true)}
                        className={`flex md:hidden w-8 h-8 rounded-full items-center justify-center font-bold transition-all shadow-lg shrink-0 ${isLight ? 'bg-black text-white' : 'bg-white text-black'}`}
                    >
                        <Plus size={16} strokeWidth={3} />
                    </button>
              </div>
          </div>
      </div>

      <div className="flex-1 flex w-full h-full overflow-hidden relative">
          
          {/* --- Mobile Category Drawer (Floating Style) --- */}
          <div 
             className={`fixed inset-0 z-[200] md:hidden transition-all duration-300 ease-out ${isMobileMenuOpen ? 'visible' : 'invisible'}`}
          >
              <div 
                className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
                onClick={() => setIsMobileMenuOpen(false)}
              />
              {/* Increased bottom margin to bottom-24 to avoid overlapping with bottom global navbar */}
              <div 
                className={`
                    absolute left-4 top-20 bottom-24 w-64 rounded-2xl shadow-2xl flex flex-col overflow-hidden border transition-transform duration-300 ease-out
                    ${isLight ? 'bg-white/95 border-white' : 'bg-[#0a0a0a]/95 border-white/10'} backdrop-blur-xl
                    ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-[150%]'}
                `}
              >
                  <div className="p-4 flex items-center justify-between border-b border-gray-100 dark:border-white/5 shrink-0">
                      <h2 className={`font-bold text-sm flex items-center gap-2 ${isLight ? 'text-black' : 'text-white'}`}>
                          <Filter size={14} /> 分类索引
                      </h2>
                      <button onClick={() => setIsMobileMenuOpen(false)} className={`p-1 rounded-full ${isLight ? 'hover:bg-gray-100' : 'hover:bg-white/10'}`}>
                          <X size={16} className={isLight ? 'text-black' : 'text-white'} />
                      </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 pb-6 custom-scrollbar">
                       <CategoryBtn 
                          id="all" 
                          label="全部工具" 
                          icon={null} 
                          active={activeCategory === 'all'} 
                          isLight={isLight} 
                          onClick={() => { setActiveCategory('all'); setIsMobileMenuOpen(false); }} 
                       />
                       <CategoryBtn 
                          id="favorites" 
                          label="我的收藏" 
                          icon={null} 
                          active={activeCategory === 'favorites'} 
                          isLight={isLight} 
                          onClick={() => { setActiveCategory('favorites'); setIsMobileMenuOpen(false); }} 
                       />
                       <div className={`h-px my-2 mx-2 ${isLight ? 'bg-gray-100' : 'bg-white/5'}`} />
                       <div className="space-y-0.5">
                            {categories.map(cat => (
                                <CategoryBtn 
                                    key={cat.id} 
                                    id={cat.id} 
                                    label={cat.label} 
                                    icon={cat.icon} 
                                    active={activeCategory === cat.id} 
                                    isLight={isLight}
                                    onClick={() => { setActiveCategory(cat.id); setIsMobileMenuOpen(false); }} 
                                />
                            ))}
                       </div>
                  </div>
              </div>
          </div>

          {/* --- Desktop Sidebar --- */}
          <div className={`hidden md:flex flex-col w-64 h-full overflow-y-auto custom-scrollbar border-r py-6 px-4 shrink-0 ${isLight ? 'border-gray-100 bg-gray-50' : 'border-white/5 bg-[#050505]'}`}>
                <div className="px-2 pb-4 mb-2">
                     <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest flex items-center gap-2">
                        <Filter size={10} /> 
                        分类索引
                     </span>
                </div>
                
                <CategoryBtn 
                    id="all" 
                    label="全部工具" 
                    icon={null} 
                    active={activeCategory === 'all'} 
                    isLight={isLight} 
                    onClick={() => { setActiveCategory('all'); setSearch(''); }} 
                />
                <CategoryBtn 
                    id="favorites" 
                    label="我的收藏" 
                    icon={null} 
                    active={activeCategory === 'favorites'} 
                    isLight={isLight} 
                    onClick={() => { setActiveCategory('favorites'); setSearch(''); }} 
                />

                <div className="space-y-0.5 mt-2">
                    {categories.map(cat => (
                        <CategoryBtn 
                            key={cat.id} 
                            id={cat.id} 
                            label={cat.label} 
                            icon={cat.icon} 
                            active={activeCategory === cat.id} 
                            isLight={isLight}
                            onClick={() => { setActiveCategory(cat.id); setSearch(''); }} 
                        />
                    ))}
                </div>
          </div>

          {/* --- Main Content --- */}
          <div className="flex-1 h-full overflow-y-auto p-4 md:p-8 custom-scrollbar bg-transparent w-full">
                
                {/* Header Info */}
                <div className="mb-6 md:mb-8 flex items-end justify-between">
                    <div className="flex items-center gap-3">
                        <h2 className={`text-xl md:text-3xl font-black tracking-tighter flex items-center gap-2 md:gap-3 ${isLight ? 'text-black' : 'text-white'}`}>
                            {search ? <Search size={20} className="md:w-7 md:h-7" /> : 
                             activeCategory === 'favorites' ? <Bookmark className="fill-yellow-500 text-yellow-500 w-5 h-5 md:w-7 md:h-7" /> : 
                             activeCategory === 'all' ? <LayoutGrid className="w-5 h-5 md:w-7 md:h-7" /> :
                             React.cloneElement(categories.find(c => c.id === activeCategory)?.icon as React.ReactElement<any> || <LayoutGrid />, { size: 20, className: "md:w-7 md:h-7" } as any)}
                            
                            <span className="truncate max-w-[200px] md:max-w-none">
                                {search ? `搜索: "${search}"` : 
                                 activeCategory === 'favorites' ? '我的收藏' : 
                                 activeCategory === 'all' ? '全部工具' :
                                 categories.find(c => c.id === activeCategory)?.label}
                            </span>
                        </h2>
                    </div>
                </div>

                {/* Content Logic */}
                {search ? (
                    // Search Results
                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4 pb-24 md:pb-24">
                        {getAllToolsFlat()
                            .filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || t.description.toLowerCase().includes(search.toLowerCase()))
                            .map((tool, idx) => (
                                <ToolCard 
                                    key={tool.id} 
                                    tool={tool} 
                                    idx={idx} 
                                    isFav={favorites.includes(tool.id)}
                                    isCustom={customTools.some(ct => ct.id === tool.id)}
                                    isLight={isLight}
                                    onToggleFav={(e) => toggleFavorite(tool.id, e)}
                                    onDelete={(e) => deleteCustomTool(tool.id, e)}
                                />
                        ))}
                    </div>
                ) : activeCategory === 'all' ? (
                    // All Categories (Grouped)
                    <div className="space-y-8 pb-24 md:pb-24">
                        {favorites.length > 0 && (
                             <div className="animate-fade-in">
                                <div className="flex items-center gap-2 mb-4 px-1">
                                    <Bookmark size={16} className="text-yellow-500 fill-current" />
                                    <span className={`text-base font-bold ${isLight ? 'text-black' : 'text-white'}`}>我的收藏</span>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4">
                                    {getToolsByCategory('favorites').map((tool, idx) => (
                                        <ToolCard 
                                            key={tool.id} 
                                            tool={tool} 
                                            idx={idx} 
                                            isFav={true}
                                            isCustom={customTools.some(ct => ct.id === tool.id)}
                                            isLight={isLight}
                                            onToggleFav={(e) => toggleFavorite(tool.id, e)}
                                            onDelete={(e) => deleteCustomTool(tool.id, e)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {categories.map(cat => {
                            const tools = getToolsByCategory(cat.id);
                            if (tools.length === 0) return null;
                            return (
                                <div key={cat.id} id={`cat-${cat.id}`} className="animate-fade-in">
                                    <div className="flex items-center gap-2 mb-4 px-1">
                                        <span className={`text-base font-bold flex items-center gap-2 ${isLight ? 'text-black' : 'text-white'}`}>
                                            {React.cloneElement(cat.icon as React.ReactElement, { size: 16 })}
                                            {cat.label}
                                        </span>
                                        <div className={`h-px flex-1 ${isLight ? 'bg-gray-100' : 'bg-white/5'}`}></div>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4">
                                        {tools.map((tool, idx) => (
                                            <ToolCard 
                                                key={tool.id} 
                                                tool={tool} 
                                                idx={idx} 
                                                isFav={favorites.includes(tool.id)}
                                                isCustom={customTools.some(ct => ct.id === tool.id)}
                                                isLight={isLight}
                                                onToggleFav={(e) => toggleFavorite(tool.id, e)}
                                                onDelete={(e) => deleteCustomTool(tool.id, e)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    // Specific Category
                    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4 pb-24 md:pb-24">
                        {getToolsByCategory(activeCategory).map((tool, idx) => (
                            <ToolCard 
                                key={tool.id} 
                                tool={tool} 
                                idx={idx} 
                                isFav={favorites.includes(tool.id)}
                                isCustom={customTools.some(ct => ct.id === tool.id)}
                                isLight={isLight}
                                onToggleFav={(e) => toggleFavorite(tool.id, e)}
                                onDelete={(e) => deleteCustomTool(tool.id, e)}
                            />
                        ))}
                    </div>
                )}
          </div>
      </div>
      
       {/* Add Tool Modal */}
       {showAddModal && (
          <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xl animate-fade-in">
              <div className={`w-full max-w-md border rounded-[32px] p-8 shadow-2xl relative overflow-hidden ${isLight ? 'bg-white border-gray-200' : 'bg-[#0a0a0a] border-white/10'}`}>
                  <h3 className={`text-xl font-black mb-6 relative z-10 ${isLight ? 'text-black' : 'text-white'}`}>添加快捷方式</h3>
                  <div className="space-y-4 relative z-10">
                      <input 
                          value={newTool.name}
                          onChange={e => setNewTool({...newTool, name: e.target.value})}
                          className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-colors ${isLight ? 'bg-gray-50 border-gray-200 text-black focus:border-black' : 'bg-white/5 border-white/10 text-white focus:border-white'}`}
                          placeholder="名称"
                      />
                       <input 
                            value={newTool.url}
                            onChange={e => setNewTool({...newTool, url: e.target.value})}
                            className={`w-full h-12 border rounded-xl px-4 text-sm outline-none transition-colors ${isLight ? 'bg-gray-50 border-gray-200 text-black focus:border-black' : 'bg-white/5 border-white/10 text-white focus:border-white'}`}
                            placeholder="URL (https://...)"
                          />
                  </div>
                  <div className="flex gap-3 mt-8 relative z-10">
                      <button onClick={() => setShowAddModal(false)} className={`flex-1 py-3.5 rounded-xl text-sm font-bold border ${isLight ? 'border-gray-200 text-gray-500 hover:bg-gray-50' : 'border-white/10 text-gray-400 hover:text-white hover:bg-white/5'}`}>取消</button>
                      <button onClick={handleAddTool} className={`flex-1 py-3.5 rounded-xl text-sm font-bold shadow-lg ${isLight ? 'bg-black text-white hover:bg-gray-900' : 'bg-white text-black hover:bg-gray-200'}`}>创建</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
