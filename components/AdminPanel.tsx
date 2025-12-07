
import React, { useState } from 'react';
import { X, Trash2, Plus, PenTool, LayoutGrid, MessageSquare } from 'lucide-react';
import { Tool, PromptTemplate } from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  customTools: Tool[];
  customPrompts: PromptTemplate[];
  onDeleteTool: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  onAddTool: (tool: Tool) => void;
  onAddPrompt: (prompt: PromptTemplate) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  customTools,
  customPrompts,
  onDeleteTool,
  onDeletePrompt,
}) => {
  const [activeTab, setActiveTab] = useState<'tools' | 'prompts'>('tools');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-[#0F0F11] border border-white/10 rounded-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#141416]">
           <div>
               <h2 className="text-2xl font-black text-white flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                       <PenTool size={20} className="text-white" />
                   </div>
                   后台管理系统
               </h2>
               <p className="text-gray-500 text-xs mt-1 ml-1">当前为本地浏览器管理模式，数据存储在LocalStorage</p>
           </div>
           <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors">
               <X size={20} className="text-gray-400" />
           </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 bg-[#0A0A0C]">
            <button 
                onClick={() => setActiveTab('tools')}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'tools' ? 'text-white border-b-2 border-red-600 bg-white/5' : 'text-gray-500 hover:text-gray-300'}`}
            >
                <LayoutGrid size={16} /> 管理自定义网址 ({customTools.length})
            </button>
            <button 
                onClick={() => setActiveTab('prompts')}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'prompts' ? 'text-white border-b-2 border-red-600 bg-white/5' : 'text-gray-500 hover:text-gray-300'}`}
            >
                <MessageSquare size={16} /> 管理自定义提示词 ({customPrompts.length})
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#050505] custom-scrollbar">
            {activeTab === 'tools' ? (
                <div className="space-y-3">
                    {customTools.length === 0 ? (
                        <div className="text-center py-20 text-gray-600">
                            暂无自定义工具，请在前台添加
                        </div>
                    ) : (
                        customTools.map(tool => (
                            <div key={tool.id} className="flex items-center justify-between p-4 rounded-xl bg-[#111] border border-white/5 hover:border-white/10 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-[#222] flex items-center justify-center text-2xl">
                                        {tool.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white">{tool.name}</h4>
                                        <p className="text-xs text-gray-500 font-mono mt-0.5">{tool.url}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => onDeleteTool(tool.id)}
                                    className="p-2 rounded-lg bg-red-900/20 text-red-500 hover:bg-red-900/40 transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {customPrompts.length === 0 ? (
                        <div className="text-center py-20 text-gray-600">
                            暂无自定义提示词，请在前台添加
                        </div>
                    ) : (
                        customPrompts.map(prompt => (
                            <div key={prompt.id} className="flex items-start justify-between p-4 rounded-xl bg-[#111] border border-white/5 hover:border-white/10 transition-colors group">
                                <div className="flex items-start gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-[#222] flex items-center justify-center text-2xl shrink-0">
                                        {prompt.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white mb-1">{prompt.title}</h4>
                                        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{prompt.content}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => onDeletePrompt(prompt.id)}
                                    className="p-2 rounded-lg bg-red-900/20 text-red-500 hover:bg-red-900/40 transition-colors shrink-0 ml-4"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
