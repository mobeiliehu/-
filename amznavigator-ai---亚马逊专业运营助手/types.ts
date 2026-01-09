
export enum MessageRole {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface GroundingLink {
  uri: string;
  title: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
  image?: string;
  groundingLinks?: GroundingLink[];
  isAnalyzing?: boolean;
}

export enum ToolMode {
  GENERAL = 'general',
  MARKET_RESEARCH = 'market_research',
  DATA_AUDIT = 'data_audit',
  COMPETITOR_INTEL = 'competitor_intel'
}
