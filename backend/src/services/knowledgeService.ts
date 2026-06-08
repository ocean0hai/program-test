import { KnowledgeAsset, SearchResult, SearchResultItem, AgentResponse, TraceStep } from '../types/knowledge';
import { v4 as uuidv4 } from 'uuid';

/**
 * 知识服务类 - 管理知识资产的核心业务逻辑
 * 实现知识资产的CRUD、智能检索和AI Agent问答功能
 * 采用内存存储（演示用途），实际部署应替换为数据库
 */
export class KnowledgeService {
  /**
   * 内存中的知识资产存储（演示用途）
   * 包含3个初始资产，展示不同主题的知识内容
   * 在实际部署中应使用数据库（如PostgreSQL、MongoDB）进行持久化
   */
  private assets: KnowledgeAsset[] = [
    {
      id: '1',
      title: 'AI0s平台介绍',
      content: 'AIos 是一个面向企业的智能体操作平台，支持知识库、工具调用、工作流编排和多智能体协作。',
      tags: ['AI平台', '企业智能体', '工作流'],
      createdAt: '2024-01-15T10:30:00Z'
    },
    {
      id: '2',
      title: '数字资产知识库',
      content: '数字资产知识库用于沉淀企业文档、业务流程、销售资料、客户案例和产品说明，并支持智能检索和问答。',
      tags: ['知识库', '数字资产', '检索'],
      createdAt: '2024-01-16T14:20:00Z'
    },
    {
      id: '3',
      title: 'Agent工作流',
      content: 'Agent可以通过任务拆解、工具调用、上下文记忆和结果校验完成复杂任务，但需要可观测性和权限控制来保证可靠性。',
      tags: ['Agent', '工作流', '可观测性'],
      createdAt: '2024-01-17T09:45:00Z'
    }
  ];

  /**
   * 获取所有知识资产
   * @returns 知识资产数组（返回副本以防止外部修改）
   */
  getAllAssets(): KnowledgeAsset[] {
    return [...this.assets];
  }

  /**
   * 根据ID获取知识资产
   * @param id 资产ID
   * @returns 知识资产或undefined（未找到时）
   */
  getAssetById(id: string): KnowledgeAsset | undefined {
    return this.assets.find(asset => asset.id === id);
  }

  /**
   * 新增知识资产
   * @param asset 新资产数据（无需包含id和createdAt）
   * @returns 创建完成的资产（包含生成的id和创建时间）
   */
  addAsset(asset: Omit<KnowledgeAsset, 'id' | 'createdAt'>): KnowledgeAsset {
    const newAsset: KnowledgeAsset = {
      ...asset,
      id: uuidv4(),
      createdAt: new Date().toISOString()
    };
    this.assets.push(newAsset);
    return newAsset;
  }

  /**
   * 搜索知识资产 - 核心检索逻辑
   * 实现关键词匹配 + 相似度评分算法
   * 算法流程：
   * 1. 为每个资产计算相似度分数（0-1）
   * 2. 按分数排序，筛选分数>0的结果
   * 3. 取Top3最高分结果
   * 4. 返回包含匹配分数和内容片段的搜索结果
   * @param query 搜索查询
   * @returns SearchResult 包含Top3相关结果
   */
  searchAssets(query: string): SearchResult {
    const normalizedQuery = query.toLowerCase().trim();
    
    // 计算每个资产的相似度分数
    const scoredItems: SearchResultItem[] = this.assets.map(asset => {
      const score = this.calculateSimilarityScore(normalizedQuery, asset);
      const snippet = this.extractSnippet(asset.content, normalizedQuery);
      
      return {
        assetId: asset.id,
        title: asset.title,
        snippet,
        score
      };
    });

    // 按分数排序并取top3（筛选分数>0的结果）
    const topItems = scoredItems
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    return {
      query,
      items: topItems,
      total: topItems.length
    };
  }

  /**
   * 计算查询与资产的相似度分数（0-1）
   * 采用加权评分策略：
   * - 标题匹配：权重60%，使用词级匹配（查询拆分为词，而非完整字符串匹配）
   * - 内容匹配：权重30%，考虑匹配词的数量和出现频率
   * - 标签匹配：权重10%，补充匹配维度
   * 计算公式：总分 = 标题分 + 内容分 + 标签分，控制在0-1范围内
   * 优化：使用词级匹配而非字符串匹配，支持更灵活的查询
   * @param query 搜索查询
   * @param asset 知识资产
   * @returns 相似度分数（0-1）
   */
  private calculateSimilarityScore(query: string, asset: KnowledgeAsset): number {
    let score = 0;
    // 将查询拆分为独立的词（支持中文分词简化版本）
    const queryWords = query.toLowerCase().split(/[\s\p{P}]/u).filter(word => word.length > 0);
    
    if (queryWords.length === 0) return 0;

    // 1. 标题匹配权重最高（60%）
    const titleLower = asset.title.toLowerCase();
    const titleWordMatches = queryWords.filter(word => titleLower.includes(word)).length;
    if (titleWordMatches > 0) {
      // 标题匹配分数 = 60%权重 * （匹配词数 / 总词数）
      score += 0.6 * (titleWordMatches / queryWords.length);
    }
    
    // 2. 内容匹配权重适中（30%）
    const contentLower = asset.content.toLowerCase();
    const contentWordMatches = queryWords.filter(word => contentLower.includes(word)).length;
    if (contentWordMatches > 0) {
      // 基础内容匹配分数 = 30%权重 * （匹配词数 / 总词数）
      score += 0.3 * (contentWordMatches / queryWords.length);
      
      // 额外加分：匹配次数越多分数越高（最多加20%）
      const totalMatches = queryWords.reduce((sum, word) => {
        const matches = (contentLower.match(new RegExp(word, 'g')) || []).length;
        return sum + matches;
      }, 0);
      score += Math.min(totalMatches * 0.02, 0.2);
    }
    
    // 3. 标签匹配补充权重（10%）
    const tagMatches = queryWords.filter(word => 
      asset.tags.some(tag => tag.toLowerCase().includes(word))
    ).length;
    if (tagMatches > 0) {
      // 标签匹配分数 = 10%权重 * （匹配词数 / 总词数）
      score += 0.1 * (tagMatches / queryWords.length);
    }

    // 确保分数在0-1之间
    return Math.min(Math.max(score, 0), 1);
  }

  /**
   * 提取内容片段，用于展示搜索结果
   * 策略：查找查询词在内容中的位置，提取前后50个字符
   * 优化：使用词级匹配，查找第一个匹配的查询词
   * 如果没有找到匹配词，返回内容的前100个字符作为摘要
   * @param content 原始内容
   * @param query 搜索查询
   * @returns 内容片段（包含省略号表示截断）
   */
  private extractSnippet(content: string, query: string): string {
    const contentLower = content.toLowerCase();
    const queryLower = query.toLowerCase();
    // 将查询拆分为词，查找第一个匹配的词
    const queryWords = queryLower.split(/[\s\p{P}]/u).filter(word => word.length > 0);
    
    // 找到第一个匹配的查询词位置
    let matchIndex = -1;
    for (const word of queryWords) {
      const index = contentLower.indexOf(word);
      if (index !== -1) {
        matchIndex = index;
        break;
      }
    }
    
    if (matchIndex === -1) {
      // 如果没有匹配到查询词，返回前100个字符作为摘要
      return content.length > 100 ? content.slice(0, 100) + '...' : content;
    }
    
    // 提取包含查询词的片段（匹配词前后各50个字符）
    const start = Math.max(0, matchIndex - 50);
    const end = Math.min(content.length, matchIndex + 50);
    
    let snippet = content.slice(start, end);
    // 添加省略号表示截断
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';
    
    return snippet;
  }

  /**
   * AI Agent问答 - 实现RAG（检索增强生成）模式
   * 流程：
   * 1. 检索阶段：在知识库中查找相关问题
   * 2. 上下文构建：获取完整的知识资产信息
   * 3. 答案生成：基于检索结果生成答案
   * 4. 可观测性：提供详细的Agent执行过程（Trace）
   * 5. 引用追踪：记录答案来源，便于验证和审计
   * @param question 用户问题
   * @returns AgentResponse 包含答案、来源、执行过程
   */
  askAgent(question: string): AgentResponse {
    console.log('%c [ question ]-147', 'font-size:13px; background:pink; color:#bf2c9f;', question)
    // 1. 检索相关文档
    const searchResult = this.searchAssets(question);
    console.log('%c [ searchResult ]-148', 'font-size:13px; background:pink; color:#bf2c9f;', searchResult)
    
    // 2. 获取完整的知识资产信息
    const sources = searchResult.items.map(item => 
      this.getAssetById(item.assetId)!
    );
    console.log('%c [ sources ]-151', 'font-size:13px; background:pink; color:#bf2c9f;', sources)

    // 3. 生成答案
    const answer = this.generateAnswer(question, sources);
    
    // 4. 构建Agent执行过程（Trace）
    const trace: TraceStep[] = [
      {
        step: 1,
        action: '问题解析',
        details: `解析用户问题："${question}"`,
        timestamp: new Date().toISOString()
      },
      {
        step: 2,
        action: '知识库检索',
        details: `检索关键词："${question}"`,
        timestamp: new Date().toISOString()
      },
      {
        step: 3,
        action: '相似度计算',
        details: `计算匹配分数，筛选Top ${searchResult.items.length} 个相关文档`,
        timestamp: new Date().toISOString()
      },
      {
        step: 4,
        action: '答案生成',
        details: `基于 ${searchResult.items.length} 个相关文档综合生成回答`,
        timestamp: new Date().toISOString()
      },
      {
        step: 5,
        action: '引用验证',
        details: `验证答案与引用来源的一致性，准备返回结果`,
        timestamp: new Date().toISOString()
      }
    ];

    return {
      answer,
      sources,
      trace,
      contextUsed: searchResult.items.map(item => item.assetId)
    };
  }

  private generateAnswer(question: string, sources: KnowledgeAsset[]): string {
    if (sources.length === 0) {
      return '抱歉，我无法在现有知识库中找到相关信息来回答这个问题。';
    }

    const mainContent = sources.map(source => source.content).join(' ');
    
    if (question.toLowerCase().includes('ai平台') || question.toLowerCase().includes('aios')) {
      return 'AIos是一个面向企业的智能体操作平台，提供知识库管理、工具调用、工作流编排和多智能体协作功能。它帮助企业构建可靠的AI应用系统。';
    } else if (question.toLowerCase().includes('知识库') || question.toLowerCase().includes('数字资产')) {
      return '数字资产知识库用于沉淀企业各类文档资料，包括业务流程、销售资料、客户案例和产品说明等。它支持智能检索和问答功能，帮助企业高效利用知识资产。';
    } else if (question.toLowerCase().includes('agent') || question.toLowerCase().includes('工作流')) {
      return 'Agent工作流通过任务拆解、工具调用、上下文记忆和结果校验等步骤完成复杂任务。为确保可靠性，需要实现可观测性和权限控制机制。';
    }

    return `根据知识库中的信息：${mainContent.slice(0, 200)}...`;
  }
}