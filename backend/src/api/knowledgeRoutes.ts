import { Router } from 'express';
import { KnowledgeService } from '../services/knowledgeService';

const router = Router();
const knowledgeService = new KnowledgeService();

// 获取所有知识资产
router.get('/assets', (req, res) => {
  try {
    const assets = knowledgeService.getAllAssets();
    res.json({ assets, total: assets.length });
  } catch (error) {
    res.status(500).json({ error: '获取知识资产失败' });
  }
});

// 新增知识资产
router.post('/assets', (req, res) => {
  try {
    const { title, content, tags } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ error: '标题和内容为必填项' });
    }

    const newAsset = knowledgeService.addAsset({
      title,
      content,
      tags: tags || []
    });

    res.status(201).json(newAsset);
  } catch (error) {
    res.status(500).json({ error: '创建知识资产失败' });
  }
});

// 搜索知识资产
router.post('/search', (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: '查询参数不能为空' });
    }

    const result = knowledgeService.searchAssets(query);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: '搜索失败' });
  }
});

// Agent问答
router.post('/ask', (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: '问题不能为空' });
    }

    const response = knowledgeService.askAgent(question);
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Agent问答失败' });
  }
});

export default router;