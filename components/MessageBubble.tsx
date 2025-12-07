
import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Copy, Check, User, AlertCircle, Bot } from 'lucide-react';
import { Message } from '../types';
import { APP_LOGO } from '../constants';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex w-full mb-6 md:mb-8 ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      <div className={`flex max-w-[95%] md:max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`
          flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center mt-1 overflow-hidden shadow-sm transition-transform hover:scale-110
          ${isUser 
            ? 'ml-3 md:ml-4 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20 shadow-lg' 
            : isError 
                ? 'mr-3 md:mr-4 bg-red-500 text-white' 
                : 'mr-3 md:mr-4 bg-white text-black border border-gray-200'}
        `}>
          {isUser ? (
              <User size={20} strokeWidth={2} />
          ) : isError ? (
              <AlertCircle size={20} />
          ) : (
              <img src={APP_LOGO} alt="AI" className="w-full h-full object-cover" />
          )}
        </div>

        {/* Content */}
        <div className={`
          relative px-5 py-3 md:px-6 md:py-4 rounded-[24px] text-sm md:text-base leading-relaxed group transition-all duration-300
          ${isUser 
            ? 'bg-blue-600 text-white rounded-tr-md shadow-lg shadow-blue-900/10 border border-blue-500' 
            : isError
              ? 'bg-red-50 text-red-600 border border-red-100 rounded-tl-md'
              : 'bg-white/5 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-white/10 rounded-tl-md shadow-sm backdrop-blur-sm'}
        `}>
          {/* Markdown Render */}
          {isUser ? (
             <div className="whitespace-pre-wrap font-medium">{message.content}</div>
          ) : (
            <div className={`markdown-body ${isError ? '' : ''}`}>
              <ReactMarkdown
                 components={{
                    code({node, className, children, ...props}) {
                      return (
                        <code className={`${className} bg-gray-100 dark:bg-white/10 rounded px-1.5 py-0.5 text-xs font-mono border border-gray-200 dark:border-white/10`} {...props}>
                          {children}
                        </code>
                      )
                    },
                    pre({node, children, ...props}) {
                        return (
                            <pre className="bg-[#111] border border-white/10 text-gray-300 p-4 rounded-2xl overflow-x-auto my-4 text-xs md:text-sm font-mono shadow-inner" {...props}>
                                {children}
                            </pre>
                        )
                    },
                    p({node, children, ...props}) {
                        return <p className="mb-2 last:mb-0" {...props}>{children}</p>
                    }
                  }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Meta Info & Actions */}
          {!isUser && !isError && (
            <div className="mt-2 flex items-center justify-between pt-2 border-t border-gray-100 dark:border-white/5 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
              <div className="text-[10px] text-gray-500 flex items-center gap-2 font-mono uppercase tracking-wider">
                 {message.modelName && <span className="flex items-center gap-1"><Bot size={10}/> {message.modelName}</span>}
              </div>
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 transition-colors text-gray-400 hover:text-black dark:hover:text-white"
                title="Copy text"
              >
                {copied ? <Check size={12} className="text-green-500"/> : <Copy size={12} />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
