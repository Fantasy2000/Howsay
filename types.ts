
export type Role = 'user' | 'model' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  modelName?: string;
  isError?: boolean;
  responseTime?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  secondaryMessages?: Message[];
  createdAt: number;
  mode: 'single' | 'arena';
  primaryModelId: string;
  secondaryModelId?: string;
}

export type ModelId = string;

export interface ModelConfig {
  id: ModelId;
  name: string;
  provider: string;
  description: string;
  icon?: string;
  url: string; // The official URL
  region: 'domestic' | 'international';
  type: 'web-only' | 'api-supported'; 
  requiresVpn?: boolean;
  requiresAuth?: boolean;
  iframeBlocked?: boolean; // New flag for X-Frame-Options
}

export interface AppSettings {
  theme: 'light' | 'dark';
  apiKeys: Record<string, string>;
  primaryModel: ModelId;
  secondaryModel: ModelId;
  internationalAllowed?: boolean;
  customBaseUrl?: string; // New: Custom OpenAI-compatible endpoint
}

export interface Tool {
  id: string;
  name: string;
  category: 'image' | 'text' | 'code' | 'video' | 'ppt' | 'music' | '3d' | 'search' | 'voice' | 'eval' | 'digital' | 'writing' | 'summary' | 'chat' | 'prompt-tool' | 'knowledge' | 'agent-platform' | 'spreadsheet';
  description: string;
  url: string;
  icon: string;
  isHot?: boolean;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  systemPrompt: string;
  isCustom?: boolean;
  createdAt?: number;
}

export interface LeaderboardEntry {
  rank: number;
  model: string;
  elo: number;
  votes: number;
  knowledge: number;
  coding: number;
  creative: number;
}

export interface PromptTemplate {
    id: string;
    title: string;
    scenario: string;
    content: string;
    icon: string;
    isCustom?: boolean;
}
