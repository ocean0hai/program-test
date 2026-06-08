import axios from 'axios';
import { KnowledgeAsset, SearchResult, AgentResponse, AssetResponse } from '../types/knowledge';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const knowledgeApi = {
  // 获取所有知识资产
  getAssets: async (): Promise<AssetResponse> => {
    const response = await api.get('/assets');
    return response.data;
  },

  // 新增知识资产
  createAsset: async (asset: Omit<KnowledgeAsset, 'id' | 'createdAt'>): Promise<KnowledgeAsset> => {
    const response = await api.post('/assets', asset);
    return response.data;
  },

  // 搜索知识资产
  searchAssets: async (query: string): Promise<SearchResult> => {
    const response = await api.post('/search', { query });
    return response.data;
  },

  // Agent问答
  askAgent: async (question: string): Promise<AgentResponse> => {
    const response = await api.post('/ask', { question });
    return response.data;
  },
};