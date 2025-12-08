
import React, { useState } from 'react';
import { User, Settings, CreditCard, Wallet, Moon, Sun, Monitor, Globe, Key, Link, ShieldCheck, Check, ChevronRight, Crown, Sparkles, BookOpen, Compass, X } from 'lucide-react';
import { AppSettings, Tool, PromptTemplate } from '../types';

interface ProfileProps {
    settings: AppSettings;
    onSaveSettings: (s: AppSettings) => void;
    themeMode: 'light' | 'dark' | 'cyber';
    setThemeMode: (mode: 'light' | 'dark') => void;
    favoritePrompts: string[];
    allPrompts: PromptTemplate[];
    customTools: Tool[];
}

export const Profile: React.FC<ProfileProps> = ({
    settings,
    onSaveSettings,
    themeMode,
    setThemeMode,
    favoritePrompts,
    allPrompts,
    customTools
}) => {
    const isLight = themeMode === 'light';
    const [activeTab, setActiveTab] = useState<'general' | 'api' | 'favorites'>('general');
    
    // Unlock Logic
    const [passwordInput, setPasswordInput] = useState('');
    const [isUnlocking, setIsUnlocking] = useState(false);
    
    const favPromptsList = allPrompts.filter(p => favoritePrompts.includes(p.id));

    const handleUnlockAttempt = () => {
        if (passwordInput === "jayhome.cc") {
            onSaveSettings({ ...settings, internationalAllowed: true });
            setIsUnlocking(false);
            setPasswordInput('');
        }
    };

    const StatCard = ({ label, value, icon: Icon, color }: any) => (
        <div className={`flex-1 p-4 rounded-2xl border flex items-center gap-4 ${isLight ? 'bg-white border-gray-100' : 'bg-[#111] border-white/10'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${color}`}>
                <Icon size={20} />
            </div>
            <div>
                <div className={`text-2xl font-black font-mono ${isLight ? 'text-black' : 'text-white'}`}>{value}</div>
                <div className="text-xs text-gray-400 font-bold uppercase">{label}</div>
            </div>
        </div>
    );

    return (
        <div className={`w-full h-full overflow-y-auto custom-scrollbar p-4 md:p-8 ${isLight ? 'bg-gray-50' : 'bg-black'}`}>
            <div className="max-w-4xl mx-auto space-y-8 pb-20">
                
                {/* Header Profile Card */}
                <div className={`relative p-8 rounded-[32px] overflow-hidden ${isLight ? 'bg-white shadow-xl shadow-gray-200' : 'bg-[#111] border border-white/10'}`}>
                    <div className="absolute top-0 right-0 p-8 opacity-20">
                        <User size={120} />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-1">
                            <div className={`w-full h-full rounded-full flex items-center justify-center overflow-hidden ${isLight ? 'bg-white' : 'bg-black'}`}>
                                <User size={40} className="text-gray-400" />
                            </div>
                        </div>
                        <div className="text-center md:text-left">
                            <div className="flex items-center gap-3 justify-center md:justify-start">
                                <h1 className={`text-3xl font-black ${isLight ? 'text-black' : 'text-white'}`}>Guest User</h1>
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-500 border border-yellow-500/50 flex items-center gap-1">
                                    <Crown size={10} fill="currentColor" /> PRO
                                </span>
                            </div>
                            <p className="text-gray-500 text-sm mt-1 font-mono">ID: 8848-9527-USER</p>
                        </div>
                    </div>

                    {/* Assets Row */}
                    <div className="flex flex-col md:flex-row gap-4 mt-8">
                        <StatCard label="Token 余额" value="1.2M" icon={CreditCard} color="bg-green-500/10 text-green-500" />
                        <StatCard label="积分" value="8,450" icon={Sparkles} color="bg-purple-500/10 text-purple-500" />
                        <StatCard label="会员天数" value="365" icon={Wallet} color="bg-blue-500/10 text-blue-500" />
                    </div>
                </div>

                {/* Settings Container */}
                <div className={`rounded-[32px] overflow-hidden border flex flex-col md:flex-row min-h-[500px] ${isLight ? 'bg-white border-gray-100 shadow-xl shadow-gray-100' : 'bg-[#0a0a0a] border-white/10'}`}>
                    
                    {/* Sidebar Tabs */}
                    <div className={`w-full md:w-64 p-4 border-b md:border-b-0 md:border-r ${isLight ? 'border-gray-100 bg-gray-50/50' : 'border-white/5 bg-[#111]/50'}`}>
                        {[
                            { id: 'general', label: '通用设置', icon: Settings },
                            { id: 'api', label: '模型接入', icon: Key },
                            { id: 'favorites', label: '我的收藏', icon: Sparkles },
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`w-full flex items-center gap-3 p-4 rounded-2xl text-sm font-bold transition-all mb-2 ${activeTab === tab.id ? (isLight ? 'bg-black text-white shadow-lg' : 'bg-white text-black shadow-lg') : (isLight ? 'text-gray-500 hover:bg-gray-100' : 'text-gray-400 hover:bg-white/5')}`}
                            >
                                <tab.icon size={18} />
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 p-6 md:p-8">
                        
                        {/* --- General Tab --- */}
                        {activeTab === 'general' && (
                            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                                <div>
                                    <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isLight ? 'text-black' : 'text-white'}`}>
                                        <Monitor size={20} /> 主题外观
                                    </h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button 
                                            onClick={() => setThemeMode('light')}
                                            className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${isLight ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-white/10 hover:bg-white/5 text-gray-400'}`}
                                        >
                                            <Sun size={24} />
                                            <span className="text-xs font-bold">浅色模式</span>
                                        </button>
                                        <button 
                                            onClick={() => setThemeMode('dark')}
                                            className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${!isLight ? 'border-white bg-white/10 text-white' : 'border-gray-200 hover:bg-gray-50 text-gray-500'}`}
                                        >
                                            <Moon size={24} />
                                            <span className="text-xs font-bold">深色模式</span>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isLight ? 'text-black' : 'text-white'}`}>
                                        <Globe size={20} /> 国际联网权限
                                    </h3>
                                    <div className={`p-6 rounded-2xl border ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#151515] border-white/10'}`}>
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className={`font-bold ${settings.internationalAllowed ? 'text-green-500' : (isLight ? 'text-gray-800' : 'text-gray-200')}`}>
                                                    {settings.internationalAllowed ? '已解锁' : '未解锁'}
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1">允许访问 ChatGPT, Claude, Gemini 等国际模型</div>
                                            </div>
                                            {!settings.internationalAllowed && (
                                                <button 
                                                    onClick={() => setIsUnlocking(true)}
                                                    className={`px-4 py-2 rounded-lg text-xs font-bold ${isLight ? 'bg-black text-white' : 'bg-white text-black'}`}
                                                >
                                                    点击解锁
                                                </button>
                                            )}
                                        </div>
                                        {isUnlocking && (
                                            <div className="mt-4 flex gap-2">
                                                <input 
                                                    type="password" 
                                                    placeholder="输入密码 (jayhome.cc)"
                                                    value={passwordInput}
                                                    onChange={e => setPasswordInput(e.target.value)}
                                                    className={`flex-1 px-4 py-2 rounded-lg text-sm outline-none border ${isLight ? 'bg-white border-gray-200 text-black' : 'bg-black border-white/20 text-white'}`}
                                                />
                                                <button onClick={handleUnlockAttempt} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold">验证</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* --- API Tab --- */}
                        {activeTab === 'api' && (
                             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                                <div>
                                    <label className="text-xs font-bold uppercase text-gray-500 mb-2 block">自定义接口地址 (Base URL)</label>
                                    <div className="relative">
                                        <Link size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input 
                                            value={settings.customBaseUrl || ''}
                                            onChange={e => onSaveSettings({...settings, customBaseUrl: e.target.value})}
                                            placeholder="https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions"
                                            className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none text-sm font-mono ${isLight ? 'bg-gray-50 border-gray-200 text-black focus:border-black' : 'bg-[#151515] border-white/10 text-white focus:border-white'}`}
                                        />
                                    </div>
                                    <p className="text-[10px] text-gray-500 mt-2">留空则默认使用阿里云 DashScope 兼容接口。</p>
                                </div>

                                <div className="space-y-4 pt-4 border-t border-dashed border-gray-200 dark:border-white/10">
                                    <h4 className={`text-sm font-bold flex items-center gap-2 ${isLight ? 'text-black' : 'text-white'}`}>
                                        <ShieldCheck size={16} /> API Keys
                                    </h4>
                                    {['gemini', 'openai', 'claude', 'deepseek', 'grok'].map(provider => (
                                        <div key={provider}>
                                            <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">{provider}</label>
                                            <input 
                                                type="password"
                                                value={settings.apiKeys[provider] || ''}
                                                onChange={e => onSaveSettings({...settings, apiKeys: {...settings.apiKeys, [provider]: e.target.value}})}
                                                placeholder={`sk-...`}
                                                className={`w-full px-4 py-2.5 rounded-xl border outline-none text-sm font-mono transition-all ${isLight ? 'bg-white border-gray-200 focus:border-blue-500' : 'bg-[#111] border-white/10 focus:border-blue-500 text-white'}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                             </div>
                        )}

                        {/* --- Favorites Tab --- */}
                        {activeTab === 'favorites' && (
                             <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                                 <div>
                                     <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight?'text-gray-400':'text-gray-500'}`}>
                                         <BookOpen size={16} /> 收藏的提示词 ({favPromptsList.length})
                                     </h3>
                                     <div className="grid gap-3">
                                         {favPromptsList.length === 0 && <div className="text-sm text-gray-400 italic">暂无收藏</div>}
                                         {favPromptsList.map(p => (
                                             <div key={p.id} className={`p-3 rounded-xl border flex items-center gap-3 ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#151515] border-white/5'}`}>
                                                 <div className="w-8 h-8 flex items-center justify-center text-lg bg-white/10 rounded-lg">{p.icon}</div>
                                                 <div className="flex-1 min-w-0">
                                                     <div className={`text-sm font-bold truncate ${isLight?'text-black':'text-white'}`}>{p.title}</div>
                                                     <div className="text-xs text-gray-500 truncate">{p.scenario}</div>
                                                 </div>
                                             </div>
                                         ))}
                                     </div>
                                 </div>

                                 <div>
                                     <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight?'text-gray-400':'text-gray-500'}`}>
                                         <Compass size={16} /> 自定义工具 ({customTools.length})
                                     </h3>
                                     <div className="grid gap-3">
                                         {customTools.length === 0 && <div className="text-sm text-gray-400 italic">暂无自定义工具</div>}
                                         {customTools.map(t => (
                                             <div key={t.id} className={`p-3 rounded-xl border flex items-center gap-3 ${isLight ? 'bg-gray-50 border-gray-200' : 'bg-[#151515] border-white/5'}`}>
                                                 <div className="w-8 h-8 flex items-center justify-center text-lg bg-white/10 rounded-lg">{t.icon}</div>
                                                 <div className={`text-sm font-bold truncate ${isLight?'text-black':'text-white'}`}>{t.name}</div>
                                             </div>
                                         ))}
                                     </div>
                                 </div>
                             </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};
