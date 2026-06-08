import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { knowledgeApi } from '../services/api'
import { KnowledgeAsset } from '../types/knowledge'
import { BookOpen, Tag, Calendar, PlusCircle, Search } from 'lucide-react'
import { format } from 'date-fns'

const KnowledgeListPage = () => {
  const [assets, setAssets] = useState<KnowledgeAsset[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadAssets()
  }, [])

  const loadAssets = async () => {
    try {
      setLoading(true)
      const response = await knowledgeApi.getAssets()
      setAssets(response.assets)
    } catch (error) {
      console.error('加载知识资产失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAssets = assets.filter(asset =>
    asset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">知识资产列表</h1>
          <p className="text-gray-600 mt-1">
            管理企业AI知识资产，包含平台介绍、知识库和工作流程等关键信息
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/assets/new"
            className="btn-primary flex items-center space-x-2"
          >
            <PlusCircle size={18} />
            <span>新增资产</span>
          </Link>
          <Link
            to="/search"
            className="btn-secondary flex items-center space-x-2"
          >
            <Search size={18} />
            <span>智能检索</span>
          </Link>
        </div>
      </div>

      {/* 搜索框 */}
      <div className="glass-card rounded-xl p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="搜索知识资产标题、内容或标签..."
            className="input-field pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
            <Search size={20} />
          </div>
        </div>
      </div>

      {/* 加载状态 */}
      {loading ? (
        <div className="card animate-pulse">
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </div>
      ) : (
        <>
          {/* 统计信息 */}
          <div className="flex flex-wrap gap-4">
            <div className="glass-card rounded-lg px-4 py-3">
              <div className="text-sm text-gray-500">资产总数</div>
              <div className="text-2xl font-bold text-gray-900">{assets.length}</div>
            </div>
            <div className="glass-card rounded-lg px-4 py-3">
              <div className="text-sm text-gray-500">搜索结果</div>
              <div className="text-2xl font-bold text-gray-900">{filteredAssets.length}</div>
            </div>
          </div>

          {/* 资产列表 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssets.map((asset) => (
              <div key={asset.id} className="card group hover:shadow-lg transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-primary-50 rounded-lg">
                    <BookOpen size={20} className="text-primary-600" />
                  </div>
                  <div className="text-xs text-gray-500">
                    {format(new Date(asset.createdAt), 'yyyy-MM-dd')}
                  </div>
                </div>

                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors mb-2">
                  {asset.title}
                </h3>
                
                <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                  {asset.content}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                  <div className="flex flex-wrap gap-1">
                    {asset.tags.map((tag, index) => (
                      <span
                        key={index}
                        className={`tag ${index === 0 ? 'tag-primary' : ''}`}
                      >
                        <Tag size={12} className="mr-1" />
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <Calendar size={12} className="mr-1" />
                    {format(new Date(asset.createdAt), 'MM/dd')}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 空状态 */}
          {filteredAssets.length === 0 && (
            <div className="card text-center py-12">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <BookOpen size={28} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchQuery ? '未找到匹配的资产' : '暂无知识资产'}
              </h3>
              <p className="text-gray-600 mb-4">
                {searchQuery
                  ? '请尝试其他搜索关键词'
                  : '点击上方"新增资产"按钮开始创建'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  清除搜索条件
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default KnowledgeListPage