export interface KnowledgeAsset {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface SearchRequest {
  query: string;
}

export interface SearchResultItem {
  assetId: string;
  title: string;
  snippet: string;
  score: number;
}

export interface SearchResult {
  query: string;
  items: SearchResultItem[];
  total: number;
}

export interface AgentRequest {
  question: string;
  contextIds?: string[];
}

export interface AgentResponse {
  answer: string;
  sources: KnowledgeAsset[];
  trace: TraceStep[];
  contextUsed: string[];
}

export interface TraceStep {
  step: number;
  action: string;
  details: string;
  timestamp: string;
}

export interface AssetResponse {
  assets: KnowledgeAsset[];
  total: number;
}