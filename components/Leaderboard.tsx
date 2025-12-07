
import React from 'react';
import { Trophy, TrendingUp, ThumbsUp, Activity } from 'lucide-react';
import { MOCK_LEADERBOARD } from '../constants';

export const Leaderboard: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto p-8 pl-24 bg-[#030303]">
       <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
               <h1 className="text-5xl font-bold text-white flex items-center gap-4 tracking-tighter">
                 全球模型排行榜
               </h1>
               <p className="text-gray-400 mt-3 font-light text-lg">基于实时性能指标与社区投票评估</p>
            </div>
            <div className="flex flex-col items-end">
                <div className="text-xs text-neon-green font-mono flex items-center gap-2 bg-green-900/20 px-3 py-1 rounded-full border border-green-900/50">
                   <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                   实时更新中
                </div>
            </div>
          </div>

          {/* Top 3 Podium Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 items-end">
             {MOCK_LEADERBOARD.slice(0, 3).map((entry, index) => (
                 <div key={entry.model} className={`glass-premium rounded-[32px] p-8 relative border-t border-white/10 ${index === 0 ? 'md:-mt-8 border-neon-purple/50 shadow-[0_0_50px_-10px_rgba(212,44,255,0.3)] bg-gradient-to-b from-neon-purple/10 to-transparent' : ''}`}>
                    <div className="absolute top-6 right-6 font-mono text-6xl font-bold opacity-10 italic">
                        {entry.rank}
                    </div>
                    <div className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                        {index === 0 ? '冠军' : index === 1 ? '亚军' : '季军'}
                    </div>
                    <h2 className="text-2xl font-bold mb-4">{entry.model}</h2>
                    <div className="flex items-end gap-2 mb-6">
                        <span className="text-4xl font-mono font-bold text-neon-blue">{entry.elo}</span>
                        <span className="text-sm text-gray-500 mb-1">ELO 分</span>
                    </div>
                    <div className="space-y-3">
                        <SkillBar label="知识" value={entry.knowledge} color="bg-neon-blue" />
                        <SkillBar label="代码" value={entry.coding} color="bg-neon-cyan" />
                        <SkillBar label="创意" value={entry.creative} color="bg-neon-purple" />
                    </div>
                 </div>
             ))}
          </div>

          {/* List View */}
          <div className="glass-premium rounded-[32px] overflow-hidden border border-white/5">
             <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="border-b border-white/5 bg-white/5 text-xs uppercase tracking-widest text-gray-500">
                      <th className="p-6 w-24 text-center">排名</th>
                      <th className="p-6">模型名称</th>
                      <th className="p-6">Elo 分数</th>
                      <th className="p-6 hidden md:table-cell">投票数</th>
                      <th className="p-6 hidden sm:table-cell">知识</th>
                      <th className="p-6 hidden sm:table-cell">逻辑</th>
                      <th className="p-6 hidden sm:table-cell">创意</th>
                   </tr>
                </thead>
                <tbody className="text-sm divide-y divide-white/5 font-mono">
                   {MOCK_LEADERBOARD.slice(3).map((entry) => (
                     <tr key={entry.model} className="hover:bg-white/5 transition-colors group">
                        <td className="p-6 text-center font-bold text-gray-500 group-hover:text-white">
                           #{entry.rank}
                        </td>
                        <td className="p-6 font-sans font-bold text-lg text-gray-300 group-hover:text-white group-hover:translate-x-2 transition-transform">
                           {entry.model}
                        </td>
                        <td className="p-6 text-neon-blue font-bold">{entry.elo}</td>
                        <td className="p-6 text-gray-500 hidden md:table-cell">
                           {(entry.votes / 1000).toFixed(1)}k
                        </td>
                        <td className="p-6 hidden sm:table-cell">
                           <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                              <div className="bg-gray-500 h-full group-hover:bg-neon-blue transition-colors" style={{width: `${entry.knowledge}%`}}></div>
                           </div>
                        </td>
                        <td className="p-6 hidden sm:table-cell">
                           <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                              <div className="bg-gray-500 h-full group-hover:bg-neon-cyan transition-colors" style={{width: `${entry.coding}%`}}></div>
                           </div>
                        </td>
                        <td className="p-6 hidden sm:table-cell">
                           <div className="w-24 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                              <div className="bg-gray-500 h-full group-hover:bg-neon-purple transition-colors" style={{width: `${entry.creative}%`}}></div>
                           </div>
                        </td>
                     </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
};

const SkillBar = ({ label, value, color }: any) => (
    <div className="flex items-center gap-3 text-xs">
        <span className="w-8 text-gray-500 uppercase font-bold">{label}</span>
        <div className="flex-1 h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
            <div className={`h-full ${color} shadow-[0_0_10px_currentColor]`} style={{ width: `${value}%` }}></div>
        </div>
        <span className="w-6 text-right text-gray-300">{value}</span>
    </div>
);
