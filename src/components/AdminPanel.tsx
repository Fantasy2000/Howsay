
import React, { useState } from 'react';
import { X, Trash2, PenTool, LayoutGrid, MessageSquare, Lock } from 'lucide-react';
import { Tool, PromptTemplate } from '../types';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  tools: Tool[];
  prompts: PromptTemplate[];
  onAddTool: (tool: Tool) => void;
  onAddPrompt: (prompt: PromptTemplate) => void;
  onDeleteTool: (id: string) => void;
  onDeletePrompt: (id: string) => void;
  isApiOnline: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  tools,
  prompts,
  onDeleteTool,
  onDeletePrompt,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'tools' | 'prompts'>('tools');
  const [loginError, setLoginError] = useState('');

  if (!isOpen) return null;

  const handleLogin = () => {
      // Local authentication
      if (password === 'admin' || password === '123456') {
          setIsAuthenticated(true);
          setLoginError('');
      } else {
          setLoginError('密码错误 (默认: admin)');
      }
  };

  if (!isAuthenticated) {
      return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="w-full max-w-md bg-[#0F0F11] border border-white/10 rounded-3xl p-8 shadow-2xl">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Lock size={20} className="text-red-500" /> 管理员登录
                    </h2>
                    <button onClick={onClose}><X className="text-gray-500" /></button>
                 </div>
                 <input 
                    type="password" 
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="请输入管理员密码..."
                    className="w-full bg-[#1A1A1D] border border-white/10 rounded-xl px-4 py-3 text-white mb-4 focus:border-red-500 outline-none"
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                 />
                 {loginError && <p className="text-red-500 text-xs mb-4">{loginError}</p>}
                 <button onClick={handleLogin} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors">
                     进入后台
                 </button>
                 <p className="text-center text-xs text-gray-600 mt-4">Local Mode</p>
            </div>
        </div>
      );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-5xl bg-[#0F0F11] border border-white/10 rounded-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#141416]">
           <div>
               <h2 className="text-2xl font-black text-white flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shadow-[0_0_20px_rgba(220,38,38,0.4)]">
                       <PenTool size={20} className="text-white" />
                   </div>
                   系统管理后台 (本地模式)
               </h2>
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
                <LayoutGrid size={16} /> 工具管理 ({tools.length})
            </button>
            <button 
                onClick={() => setActiveTab('prompts')}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === 'prompts' ? 'text-white border-b-2 border-red-600 bg-white/5' : 'text-gray-500 hover:text-gray-300'}`}
            >
                <MessageSquare size={16} /> 提示词管理 ({prompts.length})
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#050505] custom-scrollbar">
            {activeTab === 'tools' ? (
                <div className="space-y-3">
                    {tools.length === 0 ? (
                        <div className="text-center py-20 text-gray-600">
                            暂无自定义工具
                        </div>
                    ) : (
                        tools.map(tool => (
                            <div key={tool.id} className="flex items-center justify-between p-4 rounded-xl bg-[#111] border border-white/5 hover:border-white/10 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-lg bg-[#222] flex items-center justify-center text-2xl">
                                        {tool.icon}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white flex items-center gap-2">
                                            {tool.name}
                                            <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-gray-400">{tool.category}</span>
                                        </h4>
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
                    {prompts.length === 0 ? (
                         <div className="text-center py-20 text-gray-600">
                            暂无自定义提示词
                        </div>
                    ) : (
                        prompts.map(prompt => (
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
