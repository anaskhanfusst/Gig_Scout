export type ChatChannel = 'EMAIL' | 'WHATSAPP' | 'PLATFORM';
export type ChatMode = 'AI' | 'ATTENTION' | 'HUMAN';
export type ChatSender = 'ai' | 'freelancer' | 'client';

export interface ChatMessage {
  id: string;
  sender: ChatSender;
  text: string;
  createdAt: string;
}

export interface ScoutChat {
  id: string;
  freelancerId: string;
  channel: ChatChannel;
  mode: ChatMode;
  unread: boolean;
  title: string;
  party: string;
  businessId?: string;
  customerId?: string;
  requirementId?: string;
  projectId?: string;
  demoId?: string;
  templateId?: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface PortfolioPiece {
  id: string;
  freelancerId: string;
  title: string;
  client: string;
  category: string;
  summary: string;
  liveUrl: string;
  templateId?: string;
  stack: string[];
  beforeNote?: string;
  featured: boolean;
  hidden: boolean;
  order: number;
  projectId?: string;
  publishedAt: string;
}

export const CHANNEL_WORD: Record<ChatChannel, string> = {
  EMAIL: 'Email',
  WHATSAPP: 'Phone/WhatsApp',
  PLATFORM: 'Platform',
};

export const MODE_WORD: Record<ChatMode, string> = {
  AI: 'AI Handling',
  ATTENTION: 'Needs Attention',
  HUMAN: 'Human Takeover',
};
