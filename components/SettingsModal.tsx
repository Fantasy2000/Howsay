
import React, { useState } from 'react';
import { X, Globe, Lock, Key, Server, Check, ShieldCheck, Link } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isUnlocking, setIsUnlocking] = useState(false);
  
  // Local state for API Keys and Base URL
  const [customKeys, setCustomKeys] = useState(settings.apiKeys || {});
  const [baseUrl, setBaseUrl] = useState(settings.customBaseUrl || '');
  const showInternational = !!settings.internationalAllowed;

  if (!isOpen) return null;

  const handleUnlockAttempt = () => {
    const CORRECT_CODE = "jayhome.cc"; // Password logic
    
    if (passwordInput === CORRECT_CODE) {
        onSave({ ...settings, internationalAllowed: true });
        setIsUnlocking(false);
        setPasswordInput('');
        setErrorMsg('');
        onClose();
    } else {
        setErrorMsg("密码错误: Access Denied");
    }
  };

  const toggleUnlockFlow = () => {
      if (showInternational) return; // Already on
      setIsUnlocking(true);
  }

  const handleApiKeyChange = (provider: string, value: string) => {
      const newKeys = { ...customKeys, [provider]: value };
      setCustomKeys(newKeys);
      onSave({ ...settings, apiKeys: newKeys });
  }

  const handleBaseUrlChange = (value: string) => {
      setBaseUrl(value);
      onSave({ ...settings, customBaseUrl: value });
  }

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-white/10 rounded-[2rem] shadow-2xl transform transition-all scale-100 overflow-hidden relative flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/5 bg-white dark:bg-[#0a0a0a] shrink-0">
          <h2 className="text-xl font-black text-black dark:text-white flex items-center gap-3 tracking-tight font-logo">
            系统设置
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-gray-500 hover:text-black dark:hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar bg-white dark:bg-[#0a0a0a]">
          
          {/* --- 1. INTERNATIONAL REGION TOGGLE --- */}
          <div className={`rounded-xl border overflow-hidden transition-colors ${showInternational ? 'bg-green-50 border-green-200 dark:bg-green-900/10 dark:border-green-900/30' : 'bg-gray-50 dark:bg-[#111] border-gray-200 dark:border-[#222]'}`}>
              <div className="p-5 flex items-center justify-between">
                  <div>
                      <h3 className={`font-bold flex items-center gap-2 ${showInternational ? 'text-green-600 dark:text-green-400' : 'text-black dark:text-white'}`}>
                          <Globe size={18} className={showInternational ? "text-green-500" : "text-gray-400"} />
                          国外模型
                      </h3>
                      <p className="text-[10px] text-gray-500 mt-1">
                          {showInternational ? '已解锁全球模型访问权限' : '解锁 ChatGPT, Claude, Gemini 等'}
                      </p>
                  </div>
                  
                  {/* Toggle Button */}
                  <button 
                    onClick={toggleUnlockFlow}
                    disabled={showInternational}
                    className={`
                        relative w-12 h-6 rounded-full transition-colors duration-300
                        ${showInternational ? 'bg-green-500 cursor-default' : 'bg-gray-300 dark:bg-[#333] hover:bg-gray-400 dark:hover:bg-[#444]'}
                    `}
                  >
                      <div className={`
                          absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm flex items-center justify-center
                          ${showInternational ? 'translate-x-6' : 'translate-x-0'}
                      `}>
                        {showInternational && <Check size={10} className="text-green-600"/>}
                      </div>
                  </button>
              </div>

              {/* Password Input Area */}
              {isUnlocking && !showInternational && (
                  <div className="px-5 pb-5 animate-in slide-in-from-top-2">
                      <div className="bg-white dark:bg-[#000] p-4 rounded-lg border border-gray-200 dark:border-[#333]">
                          <p className="text-xs text-gray-500 mb-3">请输入密码以解锁</p>
                          <div className="flex gap-2">
                              <div className="relative flex-1">
                                  <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                  <input 
                                      type="password" 
                                      value={passwordInput}
                                      onChange={(e) => setPasswordInput(e.target.value)}
                                      placeholder="输入密码"
                                      className="w-full bg-gray-50 dark:bg-[#111] border border-gray-200 dark:border-[#333] rounded-lg pl-9 pr-3 py-2 text-xs text-black dark:text-white focus:border-black dark:focus:border-white focus:outline-none transition-colors"
                                  />
                              </div>
                              <button 
                                  onClick={handleUnlockAttempt}
                                  className="bg-black dark:bg-white text-white dark:text-black px-3 py-2 rounded-lg text-xs font-bold transition-colors"
                              >
                                  验证
                              </button>
                          </div>
                          {errorMsg && (
                              <p className="text-red-500 text-[10px] mt-2 font-mono flex items-center gap-1">
                                  <X size={10} /> {errorMsg}
                              </p>
                          )}
                          <button onClick={() => setIsUnlocking(false)} className="text-[10px] text-gray-400 mt-2 hover:text-black dark:hover:text-white underline">
                              取消
                          </button>
                      </div>
                  </div>
              )}
          </div>

          {/* --- 2. CUSTOM API CONFIG --- */}
          <div className="bg-gray-50 dark:bg-[#111] rounded-xl border border-gray-200 dark:border-[#222] p-5">
              <div className="mb-4">
                  <h3 className="font-bold text-black dark:text-white flex items-center gap-2">
                      <Server size={18} className="text-gray-400" />
                      API 配置
                  </h3>
                  <p className="text-[10px] text-gray-500 mt-1">
                      配置自定义 API 接口和密钥
                  </p>
              </div>

              <div className="space-y-4">
                  {/* Base URL Input */}
                  <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                          <Link size={10} /> 代理接口地址 (Base URL)
                      </label>
                      <input 
                          type="text" 
                          value={baseUrl}
                          onChange={(e) => handleBaseUrlChange(e.target.value)}
                          placeholder="例如: https://api.openai-proxy.com/v1/chat/completions"
                          className="w-full bg-white dark:bg-[#000] border border-gray-200 dark:border-[#333] rounded-lg px-3 py-2 text-xs text-black dark:text-gray-300 focus:border-black dark:focus:border-white focus:outline-none font-mono transition-colors"
                      />
                      <p className="text-[9px] text-gray-400">留空则使用默认 DashScope 接口。格式应包含完整路径。</p>
                  </div>

                  {/* API Keys */}
                  <div className="space-y-3 pt-2 border-t border-gray-200 dark:border-[#222]">
                      {['gemini', 'openai', 'claude', 'grok'].map((provider) => (
                        <div className="space-y-1" key={provider}>
                            <label className="text-[10px] font-bold text-gray-500 uppercase">{provider} Key</label>
                            <input 
                                type="password" 
                                value={customKeys[provider] || ''}
                                onChange={(e) => handleApiKeyChange(provider, e.target.value)}
                                placeholder={`${provider.toUpperCase()} API Key...`}
                                className="w-full bg-white dark:bg-[#000] border border-gray-200 dark:border-[#333] rounded-lg px-3 py-2 text-xs text-black dark:text-gray-300 focus:border-black dark:focus:border-white focus:outline-none font-mono transition-colors"
                            />
                        </div>
                      ))}
                  </div>
              </div>
          </div>

        </div>
      </div>
    </div>
  );
};
