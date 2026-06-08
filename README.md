# AI资产知识库平台

企业级AI Agent与数字资产知识库工作台，展示全栈能力、前端审美、AI产品理解、检索链路意识和工程质量。

## 功能特性

1. **知识资产列表展示**
   - 显示所有知识资产卡片
   - 支持搜索和过滤
   - 美观的UI设计和交互体验

2. **新增知识资产**
   - 表单验证和数据提交
   - 标签管理和自动生成
   - 实时反馈和状态提示

3. **智能检索能力**
   - 关键词匹配和相似度评分
   - 返回Top3相关结果
   - 显示匹配分数和片段

4. **AI Agent问答**
   - 基于检索结果生成回答
   - 展示Agent执行过程（Trace）
   - 显示引用来源和上下文

5. **UI/UX设计**
   - 现代、克制、有质感的设计
   - 响应式布局
   - 流畅的动画和交互

## 技术栈

### 后端
- **Node.js** + **Express.js** - 服务器框架
- **TypeScript** - 类型安全的JavaScript
- **内存存储** - 简单数据持久化（便于演示）
- **CORS** + **Helmet** - 安全中间件

### 前端
- **React 18** + **TypeScript** - 前端框架
- **Vite** - 构建工具
- **Tailwind CSS** - 实用优先的CSS框架
- **React Router** - 客户端路由
- **Lucide React** - 图标库
- **Axios** - HTTP客户端
- **date-fns** - 日期处理库

## 快速启动

### 环境要求
- Node.js 18+ 
- npm 9+

### 安装依赖
```bash
# 安装根项目依赖
npm install

# 安装后端依赖
cd backend && npm install

# 安装前端依赖
cd ../frontend && npm install
```

### 启动开发环境
```bash
# 启动后端服务（端口3001）
cd backend && npm run dev

# 启动前端服务（端口3000）
cd frontend && npm run dev

# 或者使用并发启动（推荐）
npm run dev
```

### 构建生产版本
```bash
# 构建后端
cd backend && npm run build

# 构建前端
cd frontend && npm run build

# 启动生产服务
cd backend && npm start
```

## 项目结构

```
ai-asset-knowledge-platform/
├── backend/                    # 后端服务
│   ├── src/
│   │   ├── api/               # API路由
│   │   ├── services/          # 业务逻辑服务
│   │   ├── types/             # TypeScript类型定义
│   │   └── index.ts           # 应用入口
│   ├── package.json
│   └── tsconfig.json
├── frontend/                  # 前端应用
│   ├── src/
│   │   ├── components/        # 可复用组件
│   │   ├── pages/            # 页面组件
│   │   ├── services/         # API服务层
│   │   ├── types/            # 类型定义
│   │   ├── App.tsx           # 主应用组件
│   │   └── main.tsx          # 应用入口
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── data/                      # 数据存储目录
├── config/                    # 配置文件目录
├── README.md                  # 项目文档
└── package.json               # 根项目配置
```

## API接口

### 知识资产接口
- `GET /api/assets` - 获取所有知识资产
- `POST /api/assets` - 新增知识资产
- `POST /api/search` - 检索知识资产
- `POST /api/ask` - AI Agent问答

### 数据类型

```typescript
interface KnowledgeAsset {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
}

interface SearchResultItem {
  assetId: string;
  title: string;
  snippet: string;
  score: number; // 相似度分数 0-1
}

interface AgentResponse {
  answer: string;
  sources: KnowledgeAsset[];
  trace: TraceStep[]; // Agent执行过程
  contextUsed: string[]; // 使用的资产ID
}
```

## 设计决策说明

### 1. 知识资产的数据结构设计
```typescript
interface KnowledgeAsset {
  id: string;           // 唯一标识符，使用UUID生成
  title: string;        // 资产标题，用于快速识别
  content: string;      // 详细内容，支持长篇文本
  tags: string[];       // 标签数组，便于分类和检索
  createdAt: string;    // 创建时间，ISO格式便于排序和显示
}
```
**设计考量**：
- `id`: 使用UUID确保唯一性，便于分布式系统
- `content`: 支持Markdown或纯文本，当前使用纯文本简化实现
- `tags`: 使用数组而非字符串，便于精确过滤和检索
- `createdAt`: 存储为ISO字符串，便于序列化和跨时区处理

### 2. 检索实现方式
**当前实现**：关键词匹配 + 相似度评分算法
- **标题匹配**：权重最高（60%），精确匹配最重要
- **内容匹配**：权重适中（30%），考虑匹配次数
- **标签匹配**：补充权重（10%），增加检索维度
- **相似度计算**：基于TF-IDF思想简化实现

**检索流程**：
1. 查询预处理（小写转换、去空格）
2. 为每个资产计算相似度分数
3. 按分数排序，筛选分数>0的结果
4. 取Top3最高分结果
5. 提取包含查询词的文本片段

**示例查询**："AI平台"
- 匹配标题"AI0s平台介绍" → 分数0.6
- 内容包含"AI平台" → 分数0.3
- 总分0.9 → 高相关度

### 3. 如果要接入真实向量数据库的改进方案

#### 当前架构
```javascript
// 内存存储
private assets: KnowledgeAsset[] = [];

// 简单关键词匹配
searchAssets(query: string): SearchResult
```

#### 向量数据库集成方案
1. **技术选型**
   - **存储层**：PostgreSQL + pgvector / Pinecone / Weaviate
   - **嵌入模型**：OpenAI text-embedding-3-small / BGE-M3 / 本地模型

2. **架构改进**
   ```typescript
   // 嵌入服务层
   class EmbeddingService {
     async generateEmbedding(text: string): Promise<number[]>
     async storeAssetWithEmbedding(asset: KnowledgeAsset)
   }
   
   // 向量检索服务
   class VectorSearchService {
     async searchSimilarAssets(query: string, topK: number): Promise<SearchResult>
   }
   ```

3. **数据处理流程**
   ```typescript
   // 资产创建时
   1. 用户提交资产内容
   2. 调用嵌入API生成向量
   3. 存储向量到向量数据库
   4. 关联元数据到关系数据库
   
   // 检索时
   1. 生成查询向量
   2. 在向量数据库进行相似度搜索
   3. 关联元数据并返回结果
   ```

4. **优化策略**
   - **混合检索**：关键词检索 + 向量检索，综合评分
   - **分片存储**：按标签或部门分片向量数据
   - **缓存机制**：缓存热门查询的嵌入向量
   - **异步处理**：资产嵌入异步执行，避免阻塞

### 4. 如果支持多租户的改进方案

#### 当前架构（单租户）
```typescript
class KnowledgeService {
  private assets: KnowledgeAsset[]; // 全局共享
}
```

#### 多租户架构改进
1. **数据隔离策略**
   - **方案A**：每个租户独立数据库实例（最高隔离度）
   - **方案B**：共享数据库，通过`tenant_id`字段隔离（资源效率高）
   - **方案C**：混合策略，按租户规模动态选择

2. **架构调整**
   ```typescript
   interface Tenant {
     id: string;
     name: string;
     plan: 'free' | 'pro' | 'enterprise';
     settings: TenantSettings;
   }
   
   class MultiTenantKnowledgeService {
     private getTenantAssets(tenantId: string): KnowledgeAsset[]
     private getTenantConfig(tenantId: string): TenantConfig
   }
   ```

3. **功能扩展**
   - **租户管理界面**：管理员可以管理租户和配置
   - **租户隔���中间件**：自动注入tenant_id到请求上下文
   - **资源配额**：按租户计划限制资产数量和API调用
   - **自定义配置**：每个租户可以配置自己的标签体系和检索权重

4. **技术实现**
   ```typescript
   // 数据库表结构调整
   CREATE TABLE assets (
     id UUID PRIMARY KEY,
     tenant_id UUID NOT NULL,  // 新增租户ID
     title VARCHAR(255),
     content TEXT,
     tags JSONB,
     created_at TIMESTAMP
   );
   
   // 创建租户隔离索引
   CREATE INDEX idx_assets_tenant ON assets(tenant_id);
   ```

### 5. 真实ToB场景中最担心的问题

1. **数据安全与隔离**
   - **担忧**：不同企业间的数据泄露风险
   - **解决方案**：
     - 实现严格的多租户数据隔离
     - 端到端数据加密
     - 完整的审计日志和访问控制
     - 符合GDPR、HIPAA等合规要求

2. **检索质量和性能**
   - **担忧**：大规模知识库下的检索准确性和响应时间
   - **解决方案**：
     - 实现分层检索架构（缓存层、向量层、关键词层）
     - 定期优化嵌入模型和检索算法
     - 监控检索质量指标（召回率、精确度、响应时间）
     - 支持自定义检索权重配置

3. **Agent的可靠性和可控性**
   - **担忧**：AI生成的回答不准确或不可控
   - **解决方案**：
     - 实现严格的引用验证机制
     - 支持人工审核和内容审核流程
     - 提供回答置信度评分
     - 支持问答模板和回答约束规则

4. **系统可扩展性**
   - **担忧**：高并发场景下的系统稳定性和扩展成本
   - **解决方案**：
     - 微服务架构，独立扩展各组件
     - 云原生部署，自动扩缩容
     - 成本优化策略（冷热数据分离、分级存储）
     - 全面的性能监控和告警机制

5. **用户接受度和使用成本**
   - **担忧**：企业用户的使用门槛和培训成本
   - **解决方案**：
     - 提供简洁直观的用户界面
     - 详细的帮助文档和视频教程
     - 渐进式功能发布，避免功能过载
     - 支持API集成，降低使用门槛

## 未完成事项

1. **用户认证与授权**
   - 当前实现为无认证状态
   - 需要添加JWT认证、角色权限控制

2. **数据持久化**
   - 当前使用内存存储，重启后数据丢失
   - 需要集成数据库（如PostgreSQL、MongoDB）

3. **高级检索功能**
   - 支持布尔搜索、短语搜索
   - 实现向量检索（如使用pgvector）

4. **真实AI集成**
   - 集成真实LLM（如GPT、Claude）
   - 支持流式响应和实时对话

5. **监控与日志**
   - 添加应用性能监控（APM）
   - 实现结构化日志记录

## 后续迭代计划

### 短期（1-2周）
1. **数据持久化**
   - 集成SQLite/PostgreSQL
   - 添加数据库迁移脚本

2. **用户系统**
   - 实现用户注册登录
   - 添加基础权限控制

3. **性能优化**
   - 添加API响应缓存
   - 实现前端组件懒加载

### 中期（1-2月）
1. **检索能力增强**
   - 集成向量数据库（Weaviate/Pinecone）
   - 实现混合检索策略
   - 支持多语言检索

2. **AI能力扩展**
   - 集成真实LLM API
   - 支持对话历史和上下文
   - 实现Agent工具调用

3. **企业功能**
   - 多租户支持
   - 团队协作功能
   - 审计日志和安全控制

### 长期（3-6月）
1. **平台化**
   - API对外开放
   - 开发者文档和SDK
   - 插件系统和扩展市场

2. **智能化**
   - 自动文档分类和标签生成
   - 智能内容推荐
   - 问答质量自动评估

3. **生态集成**
   - 支持第三方工具集成（Slack、Teams、Jira）
   - 数据导入导出工具
   - 监控和告警集成

## 测试

```bash
# 运行后端测试（TODO）
cd backend && npm test

# 运行前端测试（TODO）
cd frontend && npm test
```

## 贡献指南

1. Fork项目仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 许可证

本项目采用MIT许可证。详见 [LICENSE](LICENSE) 文件。

## 联系方式

如有问题或建议，请通过以下方式联系：
- 创建Issue
- 提交Pull Request
- 发送邮件至 [your-email@example.com]