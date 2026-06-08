import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import knowledgeRoutes from './api/knowledgeRoutes';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API路由
app.use('/api', knowledgeRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// 根路由
app.get('/', (req, res) => {
  res.json({
    name: 'AI Asset Knowledge Platform API',
    version: '1.0.0',
    endpoints: {
      assets: 'GET /api/assets',
      createAsset: 'POST /api/assets',
      search: 'POST /api/search',
      ask: 'POST /api/ask'
    }
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({ error: '未找到该路由' });
});

// 错误处理中间件
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`🚀 服务器运行在 http://localhost:${PORT}`);
  console.log('📚 API端点:');
  console.log(`  知识资产列表: GET http://localhost:${PORT}/api/assets`);
  console.log(`  新增知识资产: POST http://localhost:${PORT}/api/assets`);
  console.log(`  搜索知识资产: POST http://localhost:${PORT}/api/search`);
  console.log(`  Agent问答: POST http://localhost:${PORT}/api/ask`);
});

export default app;