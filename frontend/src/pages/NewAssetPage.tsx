import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { knowledgeApi } from '../services/api'
import { PlusCircle, X, Tag as TagIcon } from 'lucide-react'

const NewAssetPage = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: [] as string[],
  })
  const [newTag, setNewTag] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('标题和内容为必填项')
      return
    }

    try {
      setLoading(true)
      setError('')
      
      await knowledgeApi.createAsset({
        title: formData.title.trim(),
        content: formData.content.trim(),
        tags: formData.tags,
      })
      
      // 创建成功，跳转到资产列表
      navigate('/assets')
    } catch (err) {
      setError('创建失败，请稍后重试')
      console.error('创建资产失败:', err)
    } finally {
      setLoading(false)
    }
  }

  const addTag = () => {
    const trimmedTag = newTag.trim()
    if (trimmedTag && !formData.tags.includes(trimmedTag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, trimmedTag],
      }))
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTag.trim()) {
      e.preventDefault()
      addTag()
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">新增知识资产</h1>
        <p className="text-gray-600">
          添加新的AI知识资产，丰富企业知识库内容
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          {/* 标题输入 */}
          <div className="space-y-2">
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              标题 *
            </label>
            <input
              id="title"
              type="text"
              placeholder="请输入资产标题"
              className="input-field"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              disabled={loading}
            />
          </div>

          {/* 内容输入 */}
          <div className="space-y-2">
            <label htmlFor="content" className="block text-sm font-medium text-gray-700">
              内容 *
            </label>
            <textarea
              id="content"
              placeholder="请输入详细内容..."
              rows={6}
              className="input-field resize-none"
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              disabled={loading}
            />
          </div>

          {/* 标签管理 */}
          <div className="space-y-2">
            <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
              标签
            </label>
            <div className="flex gap-2">
              <input
                id="tags"
                type="text"
                placeholder="输入标签后按Enter添加"
                className="input-field flex-1"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
              <button
                type="button"
                onClick={addTag}
                disabled={!newTag.trim() || loading}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                添加
              </button>
            </div>
            
            {/* 标签展示 */}
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {formData.tags.map((tag) => (
                  <div
                    key={tag}
                    className="flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-full text-sm"
                  >
                    <TagIcon size={14} />
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-1 text-primary-500 hover:text-primary-700"
                      disabled={loading}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center space-x-2 flex-1 justify-center"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>创建中...</span>
              </>
            ) : (
              <>
                <PlusCircle size={18} />
                <span>创建知识资产</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('/assets')}
            disabled={loading}
            className="btn-secondary px-6"
          >
            取消
          </button>
        </div>
      </form>

      {/* 提示信息 */}
      <div className="mt-8 glass-card rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <div className="p-1.5 bg-blue-50 rounded-lg">
            <div className="w-5 h-5 text-blue-500">💡</div>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">填写建议</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• 标题应简洁明了，概括资产核心内容</li>
              <li>• 内容应详细描述，包含关键技术和应用场景</li>
              <li>• 添加相关标签有助于后续检索和管理</li>
              <li>• 保持内容专业性，确保知识资产质量</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewAssetPage